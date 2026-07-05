package com.anunextgen.apigateway.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ApiGatewayConfig {

    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
                .route("admin_service", r -> r.path("/api/admin/**")
                        .uri("lb://admin-service"))
                .route("tenant_service", r -> r.path("/api/tenants/**")
                        .uri("lb://tenant-service"))
                .route("billing_service", r -> r.path("/api/billing/**")
                        .uri("lb://billing-service"))
                .route("api_service", r -> r.path("/api/**")
                        .uri("lb://api-service"))
                .build();
    }
}