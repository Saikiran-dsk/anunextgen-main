package com.anunextgen.anusheets.security;

import org.springframework.security.oauth2.jwt.Jwt;

public record KeycloakPrincipal(
    String userId,
    String tenantId,
    String email,
    String name,
    String preferredUsername
) {
    public static KeycloakPrincipal from(Jwt jwt) {
        return new KeycloakPrincipal(
            jwt.getSubject(),
            jwt.getClaimAsString("tenantId"),
            jwt.getClaimAsString("email"),
            jwt.getClaimAsString("name"),
            jwt.getClaimAsString("preferred_username")
        );
    }
}
