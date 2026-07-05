package com.anunextgen.tenant.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

public class KeycloakJwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtDecoder jwtDecoder;
    private final Converter<Jwt, AbstractAuthenticationToken> jwtConverter;

    public KeycloakJwtAuthenticationFilter(JwtDecoder jwtDecoder, Converter<Jwt, AbstractAuthenticationToken> jwtConverter) {
        this.jwtDecoder = jwtDecoder;
        this.jwtConverter = jwtConverter;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        
        // Skip JWT authentication for public endpoints
        String requestURI = request.getRequestURI();
        if (requestURI.startsWith("/api/public/") || requestURI.startsWith("/actuator/")) {
            filterChain.doFilter(request, response);
            return;
        }

        String authorizationHeader = request.getHeader("Authorization");
        
        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            String jwtToken = authorizationHeader.substring(7);
            
            try {
                Jwt jwt = jwtDecoder.decode(jwtToken);
                AbstractAuthenticationToken authentication = jwtConverter.convert(jwt);
                
                if (authentication != null) {
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }
            } catch (JwtException | OAuth2AuthenticationException e) {
                // Invalid token - let the request continue, it will be rejected by authorization rules
                SecurityContextHolder.clearContext();
            }
        }

        filterChain.doFilter(request, response);
    }
}