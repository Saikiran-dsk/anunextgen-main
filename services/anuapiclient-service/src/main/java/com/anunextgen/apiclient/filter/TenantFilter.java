package com.anunextgen.apiclient.filter;

import com.anunextgen.apiclient.config.TenantContext;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.core.Authentication;

import java.io.IOException;

@Component
@Order(Ordered.LOWEST_PRECEDENCE - 10) // Run after Spring Security filter but before most others
public class TenantFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        
        String tenantId = null;
        String userId = null;

        // Strictly extract from JWT claims as requested
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth instanceof JwtAuthenticationToken jwtAuth) {
            tenantId = (String) jwtAuth.getTokenAttributes().get("tenantId");
            if (tenantId == null) {
                tenantId = (String) jwtAuth.getTokenAttributes().get("tenant_id"); // try alternative key
            }
            userId = (String) jwtAuth.getTokenAttributes().get("sub"); // typical user id claim
        }

        if (tenantId != null && !tenantId.isEmpty()) {
            TenantContext.setCurrentTenant(tenantId);
        }
        if (userId != null && !userId.isEmpty()) {
            TenantContext.setCurrentUser(userId);
        }

        try {
            filterChain.doFilter(request, response);
        } finally {
            TenantContext.clear();
        }
    }
}
