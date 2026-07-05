package com.anunextgen.tenant.controller;

import com.anunextgen.tenant.entity.Organisation;
import com.anunextgen.tenant.entity.User;
import com.anunextgen.tenant.repository.OrganisationRepository;
import com.anunextgen.tenant.repository.UserRepository;
import com.anunextgen.tenant.service.KeycloakService;
import com.anunextgen.tenant.service.TenantEventPublisher;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/tenant/{orgId}")
@RequiredArgsConstructor
public class TenantManagementController {

    private final OrganisationRepository organisationRepository;
    private final UserRepository userRepository;
    private final KeycloakService keycloakService;
    private final TenantEventPublisher eventPublisher;

    @PostMapping("/users")
    @PreAuthorize("hasAnyRole('TENANT_OWNER', 'TENANT_ADMIN')")
    public ResponseEntity<User> createUser(@PathVariable UUID orgId, @RequestBody UserRequest request) {
        Organisation org = organisationRepository.findById(orgId)
                .orElseThrow(() -> new RuntimeException("Organisation not found"));

        // Step 2: Check plan limits (Omitted for brevity, but should be here)

        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .loginEmail(request.getLoginEmail())
                .role(request.getRole())
                .organisation(org)
                .status("ACTIVE")
                .build();
        user = userRepository.save(user);

        // Provision in Keycloak
        Map<String, String> attributes = Map.of(
            "org_id", org.getId().toString(),
            "org_slug", org.getSlug(),
            "role", user.getRole()
        );
        keycloakService.createUser(user.getLoginEmail(), user.getFirstName(), user.getLastName(), "Temp123!", attributes);

        eventPublisher.publishUserCreated(user);

        return ResponseEntity.ok(user);
    }

    @GetMapping("/users")
    @PreAuthorize("hasAnyRole('TENANT_OWNER', 'TENANT_ADMIN')")
    public ResponseEntity<List<User>> listUsers(@PathVariable UUID orgId) {
        // This is a simplified list, should be paginated and filtered by orgId
        return ResponseEntity.ok(userRepository.findAll());
    }

    @Data
    public static class UserRequest {
        private String firstName;
        private String lastName;
        private String loginEmail;
        private String role;
    }
}
