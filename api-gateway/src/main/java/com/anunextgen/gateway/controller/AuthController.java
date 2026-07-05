package com.anunextgen.gateway.controller;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.Map;

/**
 * AuthController for AnuNextGen API Gateway
 * Handles platform login (/api/auth/login) and tenant-specific login (/api/auth/tenant-login)
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final WebClient webClient;

    // The Keycloak base URL used to build token endpoints (e.g. http://keycloak:8080)
    @Value("${keycloak.base-url:http://keycloak:8080}")
    private String keycloakBaseUrl;

    // Default realm for platform-level login (e.g. marketing site login)
    @Value("${keycloak.default-realm:anunextgen}")
    private String defaultRealm;

    public AuthController() {
        this.webClient = WebClient.create();
    }

    /**
     * Platform-level login using the default realm (anunextgen).
     * Used by the marketing app and any admin-level auth.
     * Body: { username, password }
     */
    @PostMapping("/login")
    public Mono<ResponseEntity<Object>> login(@RequestBody LoginRequest request) {
        String realm = (request.getRealm() != null && !request.getRealm().isBlank())
                ? request.getRealm()
                : defaultRealm;
        return doLogin(realm, request.getUsername(), request.getPassword());
    }

    /**
     * Tenant-specific login using the tenant's realm (their subdomain).
     * Used by the shell app after registration.
     * Body: { username, password, realm }
     */
    @PostMapping("/tenant-login")
    public Mono<ResponseEntity<Object>> tenantLogin(@RequestBody LoginRequest request) {
        if (request.getRealm() == null || request.getRealm().isBlank()) {
            return Mono.just(ResponseEntity.badRequest()
                    .body(Map.of("message", "realm is required for tenant login")));
        }
        return doLogin(request.getRealm(), request.getUsername(), request.getPassword());
    }

    private Mono<ResponseEntity<Object>> doLogin(String realm, String username, String password) {
        if (password == null || password.isBlank()) {
            return Mono.just(ResponseEntity.badRequest().body("Password is required"));
        }

        String tokenUrl = keycloakBaseUrl + "/realms/" + realm + "/protocol/openid-connect/token";
        System.out.println("[AUTH] Login attempt → realm=" + realm + " user=" + username + " url=" + tokenUrl);

        return webClient.post()
                .uri(tokenUrl)
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(BodyInserters.fromFormData("grant_type", "password")
                        .with("client_id", "mfe-shell")
                        .with("username", username)
                        .with("password", password.trim()))
                .retrieve()
                .bodyToMono(Map.class)
                .map(response -> ResponseEntity.ok((Object) response))
                .onErrorResume(e -> {
                    System.err.println("[AUTH] Login FAILED → realm=" + realm + " user=" + username + " error=" + e.getMessage());
                    return Mono.just(ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                            .body(Map.of("message", "Authentication failed: " + e.getMessage())));
                });
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginRequest {
        private String username;
        private String password;
        private String realm;
    }
}
