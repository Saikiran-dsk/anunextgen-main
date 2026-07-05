package com.anunextgen.apiclient.controller;

import com.anunextgen.apiclient.entity.Environment;
import com.anunextgen.apiclient.repository.EnvironmentRepository;
import com.anunextgen.apiclient.util.EncryptionUtils;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.RequiredArgsConstructor;
import com.anunextgen.apiclient.config.TenantContext;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;
import java.util.UUID;

@RestController
@RequestMapping("/api/environments")
@RequiredArgsConstructor
public class EnvironmentController {

    private final EnvironmentRepository environmentRepository;
    private final EncryptionUtils encryptionUtils;
    private final ObjectMapper objectMapper;

    @GetMapping
    public List<Environment> getAll() {
        try {
            String tenantId = TenantContext.getCurrentTenant();
            String userId = TenantContext.getCurrentUser();

            // Ensure COMMON environment exists - wrap in separate try to not break overall fetch
            try {
                if (environmentRepository.findByTenantIdAndUserIdAndIsGlobal(tenantId, userId, true).isEmpty()) {
                    // Try to find if there's an environment named "Global" to migrate it
                    List<Environment> existing = environmentRepository.findByTenantIdAndUserId(tenantId, userId);
                    Environment target = existing.stream()
                        .filter(e -> "Global".equalsIgnoreCase(e.getName()) || "COMMON".equalsIgnoreCase(e.getName()))
                        .findFirst()
                        .orElse(null);

                    if (target != null) {
                        target.setName("COMMON");
                        target.setGlobal(true);
                        target.setActive(true);
                        environmentRepository.save(target);
                    } else {
                        // Create fresh COMMON if none exists
                        Environment global = Environment.builder()
                                .name("COMMON")
                                .tenantId(tenantId)
                                .userId(userId)
                                .isGlobal(true)
                                .variables("[]")
                                .isActive(true)
                                .build();
                        environmentRepository.save(global);
                    }
                } else {
                    // Just ensure the name is correct if it exists
                    environmentRepository.findByTenantIdAndUserIdAndIsGlobal(tenantId, userId, true)
                        .ifPresent(env -> {
                            if (!"COMMON".equals(env.getName())) {
                                env.setName("COMMON");
                                environmentRepository.save(env);
                            }
                        });
                }
            } catch (Exception e) {
                System.err.println("Error ensuring common environment: " + e.getMessage());
                e.printStackTrace();
            }

            List<Environment> environments = environmentRepository.findByTenantIdAndUserId(tenantId, userId);
            // Mask secrets when returning
            environments.forEach(this::maskSecrets);
            return environments;
        } catch (Exception e) {
            System.err.println("Error in EnvironmentController.getAll: " + e.getMessage());
            e.printStackTrace();
            return List.of(); // Return empty list instead of 500
        }
    }

    @PostMapping
    public Environment create(@RequestBody Environment environment) {
        // Prevent manual creation of global environments via API
        environment.setGlobal(false);
        environment.setTenantId(TenantContext.getCurrentTenant());
        environment.setUserId(TenantContext.getCurrentUser());
        encryptSecrets(environment);
        return environmentRepository.save(environment);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Environment> update(@PathVariable UUID id, @RequestBody Environment details) {
        return environmentRepository.findById(id)
                .filter(env -> Objects.equals(env.getTenantId(), TenantContext.getCurrentTenant()) && 
                               Objects.equals(env.getUserId(), TenantContext.getCurrentUser()))
                .map(env -> {
                    // Only update name if not global to prevent renaming "COMMON"
                    if (!env.isGlobal()) {
                        env.setName(details.getName());
                    }
                    env.setVariables(details.getVariables());
                    env.setActive(details.isActive());
                    encryptSecrets(env);
                    return ResponseEntity.ok(environmentRepository.save(env));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/activate")
    public ResponseEntity<Environment> activate(@PathVariable UUID id) {
        // Disable others for this tenant/user (excluding Global which is always available)
        List<Environment> all = environmentRepository.findByTenantIdAndUserId(
            TenantContext.getCurrentTenant(),
            TenantContext.getCurrentUser()
        );
        all.forEach(e -> { 
            if (e.isGlobal()) {
                e.setActive(true); // COMMON must always be active
            } else {
                e.setActive(false); 
            }
        });
        environmentRepository.saveAll(all);

        return environmentRepository.findById(id)
                .filter(env -> Objects.equals(env.getTenantId(), TenantContext.getCurrentTenant()) && 
                               Objects.equals(env.getUserId(), TenantContext.getCurrentUser()))
                .map(env -> {
                    env.setActive(true);
                    return ResponseEntity.ok(environmentRepository.save(env));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        return environmentRepository.findById(id)
                .filter(env -> Objects.equals(env.getTenantId(), TenantContext.getCurrentTenant()) && 
                               Objects.equals(env.getUserId(), TenantContext.getCurrentUser()))
                .map(env -> {
                    if (env.isGlobal()) {
                        // Return error or forbidden for deleting COMMON
                        return ResponseEntity.status(403).<Void>build();
                    }
                    environmentRepository.delete(env);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    private void encryptSecrets(Environment env) {
        if (env.getVariables() == null || env.getVariables().isEmpty()) return;
        try {
            JsonNode root = objectMapper.readTree(env.getVariables());
            if (root.isArray()) {
                for (JsonNode node : root) {
                    ObjectNode obj = (ObjectNode) node;
                    if (obj.has("type") && "secret".equals(obj.get("type").asText())) {
                        String plainValue = obj.get("value").asText();
                        if (plainValue != null && !plainValue.isEmpty() && !plainValue.startsWith("ENC(")) {
                            obj.put("value", "ENC(" + encryptionUtils.encrypt(plainValue) + ")");
                        }
                    }
                }
                env.setVariables(objectMapper.writeValueAsString(root));
            }
        } catch (Exception e) {
            // Log error
        }
    }

    private void maskSecrets(Environment env) {
        if (env.getVariables() == null || env.getVariables().isEmpty()) return;
        try {
            JsonNode root = objectMapper.readTree(env.getVariables());
            if (root.isArray()) {
                for (JsonNode node : root) {
                    ObjectNode obj = (ObjectNode) node;
                    if (obj.has("type") && "secret".equals(obj.get("type").asText())) {
                        obj.put("value", "••••••••");
                    }
                }
                env.setVariables(objectMapper.writeValueAsString(root));
            }
        } catch (Exception e) {
            // Log error
        }
    }
}
