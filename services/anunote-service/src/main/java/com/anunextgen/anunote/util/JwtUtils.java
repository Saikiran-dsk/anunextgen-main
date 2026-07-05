package com.anunextgen.anunote.util;

import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

@Component
public class JwtUtils {

    public String getUserId(Jwt jwt) {
        return jwt.getSubject();
    }

    public String getEmail(Jwt jwt) {
        return jwt.getClaimAsString("email");
    }

    @SuppressWarnings("unchecked")
    public List<String> getRoles(Jwt jwt) {
        Map<String, Object> realmAccess = jwt.getClaimAsMap("realm_access");
        if (realmAccess != null && realmAccess.containsKey("roles")) {
            return (List<String>) realmAccess.get("roles");
        }
        return List.of();
    }

    public String getPreferredUsername(Jwt jwt) {
        return jwt.getClaimAsString("preferred_username");
    }

    public String getName(Jwt jwt) {
        return jwt.getClaimAsString("name");
    }
}