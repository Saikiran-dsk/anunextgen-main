package com.anunextgen.tenant.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class KeycloakService {

    private final WebClient.Builder webClientBuilder;

    @Value("${keycloak.auth-server-url:http://keycloak:8080}")
    private String authServerUrl;

    @Value("${keycloak.realm}")
    private String realm;

    @Value("${keycloak.resource:tenant-service}")
    private String clientId;

    @Value("${keycloak.credentials.secret:tenant-service-secret}")
    private String clientSecret;

    @Value("${keycloak.admin-user:admin}")
    private String adminUser;

    @Value("${keycloak.admin-password:admin}")
    private String adminPassword;

    public Mono<String> getMasterAdminToken() {
        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("grant_type", "password");
        formData.add("client_id", "admin-cli");
        formData.add("username", adminUser);
        formData.add("password", adminPassword);

        return webClientBuilder.build()
                .post()
                .uri(authServerUrl + "/realms/master/protocol/openid-connect/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(BodyInserters.fromFormData(formData))
                .retrieve()
                .onStatus(status -> status.isError(), response -> response.bodyToMono(String.class)
                        .flatMap(body -> {
                            System.err.println("Keycloak Master Token Error body: " + body);
                            return Mono.<Throwable>error(new RuntimeException("Failed to get master token: " + body));
                        }))
                .bodyToMono(Map.class)
                .map(res -> (String) res.get("access_token"));
    }

    public Mono<String> getAdminToken() {
        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("grant_type", "client_credentials");
        formData.add("client_id", clientId);
        formData.add("client_secret", clientSecret);

        return webClientBuilder.build()
                .post()
                .uri(authServerUrl + "/realms/" + realm + "/protocol/openid-connect/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(BodyInserters.fromFormData(formData))
                .retrieve()
                .onStatus(status -> status.isError(), response -> response.bodyToMono(String.class)
                        .flatMap(body -> {
                            System.err.println("Keycloak App Token Error body: " + body);
                            return Mono.<Throwable>error(new RuntimeException("Failed to get app token: " + body));
                        }))
                .bodyToMono(Map.class)
                .map(res -> (String) res.get("access_token"));
    }

    public Mono<Void> createUser(String email, String firstName, String lastName, String password,
            Map<String, String> attributes) {
        return getAdminToken().flatMap(token -> {
            Map<String, Object> userBody = Map.of(
                    "username", email,
                    "email", email,
                    "firstName", firstName,
                    "lastName", lastName,
                    "enabled", true,
                    "emailVerified", false,
                    "attributes", attributes,
                    "credentials", List.of(Map.of(
                            "type", "password",
                            "value", password,
                            "temporary", false)));

            return webClientBuilder.build()
                    .post()
                    .uri(authServerUrl + "/admin/realms/" + realm + "/users")
                    .header("Authorization", "Bearer " + token)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(userBody)
                    .retrieve()
                    .onStatus(status -> status.isError(), response -> response.bodyToMono(String.class)
                            .flatMap(body -> {
                                System.err.println("Keycloak Create User Error body: " + body);
                                return Mono.<Throwable>error(new RuntimeException("Failed to create user: " + body));
                            }))
                    .toBodilessEntity();
        }).then();
    }

    public Mono<Void> createRealm(String realmName) {
        return getMasterAdminToken().flatMap(token -> {
            Map<String, Object> realmBody = new java.util.HashMap<>();
            realmBody.put("realm", realmName);
            realmBody.put("enabled", true);
            realmBody.put("displayName", realmName.substring(0, 1).toUpperCase() + realmName.substring(1) + " Workspace");
            realmBody.put("accessTokenLifespan", 86400); // 24 hours
            realmBody.put("ssoSessionIdleTimeout", 86400); // 24 hours
            realmBody.put("ssoSessionMaxLifespan", 604800); // 7 days
            realmBody.put("accessCodeLifespan", 300); // 5 minutes

            return webClientBuilder.build()
                    .post()
                    .uri(authServerUrl + "/admin/realms")
                    .header("Authorization", "Bearer " + token)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(realmBody)
                    .retrieve()
                    .onStatus(status -> status.isError(), response -> {
                        if (response.statusCode().value() == 409) {
                            System.out.println("Keycloak: Realm " + realmName + " already exists. Skipping creation.");
                            return Mono.empty();
                        }
                        return response.bodyToMono(String.class)
                                .flatMap(body -> {
                                    System.err.println("Keycloak Create Realm Error body: " + body);
                                    return Mono
                                            .<Throwable>error(new RuntimeException("Failed to create realm: " + body));
                                });
                    })
                    .toBodilessEntity();
        }).then();
    }

    public Mono<Void> createAdminUserInRealm(String realmName, String email, String firstName, String lastName,
            String password) {
        return getMasterAdminToken().flatMap(token -> {
            Map<String, Object> userBody = Map.of(
                    "username", email,
                    "email", email,
                    "firstName", firstName,
                    "lastName", lastName,
                    "enabled", true,
                    "emailVerified", true,
                    "credentials", List.of(Map.of(
                            "type", "password",
                            "value", password,
                            "temporary", false)));

            return webClientBuilder.build()
                    .post()
                    .uri(authServerUrl + "/admin/realms/" + realmName + "/users")
                    .header("Authorization", "Bearer " + token)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(userBody)
                    .retrieve()
                    .onStatus(status -> status.isError(), response -> {
                        if (response.statusCode().value() == 409) {
                            System.out.println("Keycloak: Admin user " + email + " already exists in realm " + realmName
                                    + ". Skipping creation.");
                            return Mono.empty();
                        }
                        return response.bodyToMono(String.class)
                                .flatMap(body -> {
                                    System.err.println("Keycloak Create Admin Error body: " + body);
                                    return Mono.<Throwable>error(
                                            new RuntimeException("Failed to create admin user: " + body));
                                });
                    })
                    .toBodilessEntity();
        }).then();
    }

    public Mono<Void> verifyEmail(String keycloakId) {
        return getAdminToken().flatMap(token -> webClientBuilder.build()
                .put()
                .uri(authServerUrl + "/admin/realms/" + realm + "/users/" + keycloakId)
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(Map.of("emailVerified", true))
                .retrieve()
                .onStatus(status -> status.isError(), response -> response.bodyToMono(String.class)
                        .flatMap(body -> {
                            System.err.println("Keycloak Verify Email Error body: " + body);
                            return Mono.<Throwable>error(
                                    new RuntimeException("Failed to verify email in Keycloak: " + body));
                        }))
                .toBodilessEntity()).then();
    }

    public Mono<Void> disableUser(String keycloakId) {
        return getAdminToken().flatMap(token -> webClientBuilder.build()
                .put()
                .uri(authServerUrl + "/admin/realms/" + realm + "/users/" + keycloakId)
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(Map.of("enabled", false))
                .retrieve()
                .onStatus(status -> status.isError(), response -> response.bodyToMono(String.class)
                        .flatMap(body -> {
                            System.err.println("Keycloak Disable User Error body: " + body);
                            return Mono.<Throwable>error(
                                    new RuntimeException("Failed to disable user in Keycloak: " + body));
                        }))
                .toBodilessEntity()).then();
    }

    public Mono<Void> createClientInRealm(String realmName, Map<String, Object> clientBody) {
        return getMasterAdminToken().flatMap(token -> webClientBuilder.build()
                .post()
                .uri(authServerUrl + "/admin/realms/" + realmName + "/clients")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(clientBody)
                .retrieve()
                .onStatus(status -> status.isError(), response -> {
                    if (response.statusCode().value() == 409) {
                        System.out.println(
                                "Keycloak: Client already exists in realm " + realmName + ". Skipping creation.");
                        return Mono.empty();
                    }
                    return response.bodyToMono(String.class)
                            .flatMap(body -> {
                                System.err.println("Keycloak Create Client Error body: " + body);
                                return Mono.<Throwable>error(new RuntimeException("Failed to create client: " + body));
                            });
                })
                .toBodilessEntity()).then();
    }

    public Mono<Void> createRoleInRealm(String realmName, String roleName) {
        return getMasterAdminToken().flatMap(token -> webClientBuilder.build()
                .post()
                .uri(authServerUrl + "/admin/realms/" + realmName + "/roles")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(Map.of("name", roleName))
                .retrieve()
                .onStatus(status -> status.isError(), response -> {
                    if (response.statusCode().value() == 409)
                        return Mono.empty();
                    return response.bodyToMono(String.class)
                            .flatMap(body -> Mono.error(new RuntimeException("Failed to create role: " + body)));
                })
                .toBodilessEntity()).then();
    }

    public Mono<String> getUserIdByUsername(String realmName, String username) {
        return getMasterAdminToken().flatMap(token -> webClientBuilder.build()
                .get()
                .uri(authServerUrl + "/admin/realms/" + realmName + "/users?username=" + username)
                .header("Authorization", "Bearer " + token)
                .retrieve()
                .bodyToMono(List.class)
                .map(users -> {
                    if (users.isEmpty())
                        throw new RuntimeException("User not found: " + username);
                    return (String) ((Map<?, ?>) users.get(0)).get("id");
                }));
    }

    public Mono<Void> addRealmRoleToUser(String realmName, String username, String roleName) {
        return Mono.zip(getMasterAdminToken(), getUserIdByUsername(realmName, username)).flatMap(tuple -> {
            String token = tuple.getT1();
            String userId = tuple.getT2();

            return webClientBuilder.build()
                    .get()
                    .uri(authServerUrl + "/admin/realms/" + realmName + "/roles/" + roleName)
                    .header("Authorization", "Bearer " + token)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .flatMap(role -> webClientBuilder.build()
                            .post()
                            .uri(authServerUrl + "/admin/realms/" + realmName + "/users/" + userId
                                    + "/role-mappings/realm")
                            .header("Authorization", "Bearer " + token)
                            .contentType(MediaType.APPLICATION_JSON)
                            .bodyValue(List.of(role))
                            .retrieve()
                            .toBodilessEntity());
        }).then();
    }
}
