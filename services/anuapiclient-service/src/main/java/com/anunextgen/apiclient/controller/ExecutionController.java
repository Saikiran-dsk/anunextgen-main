package com.anunextgen.apiclient.controller;

import com.anunextgen.apiclient.entity.Environment;
import com.anunextgen.apiclient.entity.RequestHistory;
import com.anunextgen.apiclient.repository.EnvironmentRepository;
import com.anunextgen.apiclient.repository.RequestHistoryRepository;
import com.anunextgen.apiclient.util.EncryptionUtils;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.anunextgen.apiclient.config.TenantContext;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/execute")
@RequiredArgsConstructor
public class ExecutionController {

    private final EnvironmentRepository environmentRepository;
    private final RequestHistoryRepository historyRepository;
    private final EncryptionUtils encryptionUtils;
    private final ObjectMapper objectMapper;
    private final WebClient.Builder webClientBuilder;

    @PostMapping
    public Mono<ResponseEntity<Map<String, Object>>> execute(@RequestBody ExecutionRequest request,
                                                            @RequestParam(required = false) UUID environmentId) {

        Map<String, String> resolvedVariables = new HashMap<>();
        String tenantId = TenantContext.getCurrentTenant();
        String userId = TenantContext.getCurrentUser();

        // 1. Fetch Variables Only If Authenticated
        if (tenantId != null && userId != null) {
            // Global Variables (Baseline)
            environmentRepository.findByTenantIdAndUserIdAndIsGlobal(tenantId, userId, true)
                .ifPresent(globalEnv -> {
                    resolvedVariables.putAll(getDecryptedVariables(globalEnv));
                });

            // Active Environment Variables (Override)
            if (environmentId != null) {
                environmentRepository.findById(environmentId)
                    .filter(env -> env.getTenantId().equals(tenantId) && env.getUserId().equals(userId))
                    .ifPresent(env -> {
                        resolvedVariables.putAll(getDecryptedVariables(env));
                    });
            }
        }

        String url = resolve(request.getUrl(), resolvedVariables);
        Map<String, String> headers = new HashMap<>();
        if (request.getHeaders() != null) {
            request.getHeaders().forEach((k, v) -> headers.put(k, resolve(v, resolvedVariables)));
        }

        Object body = request.getBody();
        if (body instanceof String) {
            body = resolve((String) body, resolvedVariables);
        }

        WebClient webClient = webClientBuilder.build();

        long startTime = System.currentTimeMillis();

        return webClient.method(HttpMethod.valueOf(request.getMethod()))
                .uri(url)
                .headers(h -> headers.forEach(h::add))
                .bodyValue(body != null ? body : "")
                .exchangeToMono(response -> {
                    long endTime = System.currentTimeMillis();
                    long elapsed = endTime - startTime;
                    Map<String, Object> result = new HashMap<>();
                    result.put("status", response.statusCode().value());
                    result.put("statusText", response.statusCode().toString());
                    result.put("responseTime", elapsed);

                    // Capture response headers
                    Map<String, String> responseHeaders = new HashMap<>();
                    response.headers().asHttpHeaders().forEach((key, values) -> {
                        responseHeaders.put(key, String.join(", ", values));
                    });
                    result.put("headers", responseHeaders);

                    return response.bodyToMono(String.class)
                            .defaultIfEmpty("")
                            .map(bodyStr -> {
                                // Try to parse as JSON
                                try {
                                    Object parsed = objectMapper.readValue(bodyStr, Object.class);
                                    result.put("data", parsed);
                                } catch (Exception e) {
                                    result.put("data", bodyStr);
                                }
                                result.put("sizeBytes", bodyStr.getBytes().length);

                                // Auto-persist history only if authenticated
                                if (tenantId != null && userId != null) {
                                    persistHistory(request, url, response.statusCode().value(), elapsed, bodyStr);
                                }

                                return ResponseEntity.ok(result);
                            });
                })
                .timeout(Duration.ofSeconds(30))
                .onErrorResume(e -> {
                    long elapsed = System.currentTimeMillis() - startTime;
                    Map<String, Object> errorResult = new HashMap<>();
                    errorResult.put("status", 0);
                    errorResult.put("statusText", "Error");
                    errorResult.put("responseTime", elapsed);
                    errorResult.put("data", Map.of("error", e.getMessage() != null ? e.getMessage() : "Unknown error"));
                    errorResult.put("headers", Map.of());
                    errorResult.put("sizeBytes", 0);

                    // Persist error in history only if authenticated
                    if (tenantId != null && userId != null) {
                        persistHistory(request, url, 0, elapsed, e.getMessage());
                    }

                    return Mono.just(ResponseEntity.ok(errorResult));
                });
    }

    private void persistHistory(ExecutionRequest request, String resolvedUrl, int status, long elapsed, String responseBody) {
        String tenantId = TenantContext.getCurrentTenant();
        String userId = TenantContext.getCurrentUser();
        if (tenantId == null || userId == null) return;

        try {
            String requestSnapshot = objectMapper.writeValueAsString(Map.of(
                "method", request.getMethod(),
                "url", request.getUrl(),
                "resolvedUrl", resolvedUrl != null ? resolvedUrl : "",
                "headers", request.getHeaders() != null ? request.getHeaders() : Map.of()
            ));

            RequestHistory history = RequestHistory.builder()
                    .tenantId(tenantId)
                    .userId(userId)
                    .method(request.getMethod())
                    .url(resolvedUrl != null ? resolvedUrl : request.getUrl())
                    .responseStatus(status)
                    .responseTimeMs(elapsed)
                    .responseSizeBytes(responseBody != null ? responseBody.getBytes().length : 0)
                    .requestSnapshot(requestSnapshot)
                    .responseSnapshot(responseBody != null ? responseBody.substring(0, Math.min(responseBody.length(), 10000)) : null)
                    .build();
            historyRepository.save(history);
        } catch (Exception e) {
            // Non-critical — log and continue
            System.err.println("Failed to persist history: " + e.getMessage());
        }
    }

    private Map<String, String> getDecryptedVariables(Environment env) {
        Map<String, String> vars = new HashMap<>();
        if (env.getVariables() == null || env.getVariables().isEmpty()) return vars;
        try {
            JsonNode root = objectMapper.readTree(env.getVariables());
            if (root.isArray()) {
                for (JsonNode node : root) {
                    String key = node.get("key").asText();
                    String value = node.get("value").asText();
                    if (value.startsWith("ENC(")) {
                        value = encryptionUtils.decrypt(value.substring(4, value.length() - 1));
                    }
                    vars.put(key, value);
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to decrypt variables: " + e.getMessage());
        }
        return vars;
    }

    private String resolve(String input, Map<String, String> variables) {
        if (input == null) return null;
        String output = input;
        for (Map.Entry<String, String> entry : variables.entrySet()) {
            output = output.replace("{{" + entry.getKey() + "}}", entry.getValue());
        }
        return output;
    }

    @Data
    public static class ExecutionRequest {
        private String method;
        private String url;
        private Map<String, String> headers;
        private Object body;
    }
}
