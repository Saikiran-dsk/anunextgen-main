package com.anunextgen.anusheets.security;

import com.anunextgen.anusheets.exception.TenantMismatchException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class TenantAwareFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        var auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth instanceof JwtAuthenticationToken jwtAuth) {
            Jwt jwt = jwtAuth.getToken();
            String jwtTenantId = jwt.getClaimAsString("tenantId");
            String headerTenantId = request.getHeader("X-Tenant-Id");

            if (jwtTenantId == null) {
                // If not in JWT, maybe it's a platform-level user? 
                // For AnuNextGen, we expect it in the JWT for tenant users.
                TenantContext.setCurrentTenant(headerTenantId);
            } else {
                if (headerTenantId != null && !jwtTenantId.equals(headerTenantId)) {
                    throw new TenantMismatchException("Tenant ID mismatch between token and header");
                }
                TenantContext.setCurrentTenant(jwtTenantId);
            }
        }

        try {
            filterChain.doFilter(request, response);
        } finally {
            TenantContext.clear();
        }
    }
}
