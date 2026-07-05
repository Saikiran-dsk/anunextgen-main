package com.anunextgen.gateway.config;

import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
public class TenantDetectionFilter implements GlobalFilter, Ordered {

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String host = exchange.getRequest().getHeaders().getFirst("Host");
        
        if (host != null && host.endsWith(".anunextgen.com") && !host.startsWith("app.") && !host.startsWith("admin.")) {
            String subdomain = host.replace(".anunextgen.com", "");
            
            ServerHttpRequest request = exchange.getRequest().mutate()
                    .header("X-Tenant-ID", subdomain)
                    .build();
            
            System.out.println("[GATEWAY] Detected tenant: " + subdomain);
            return chain.filter(exchange.mutate().request(request).build());
        }
        
        return chain.filter(exchange);
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE;
    }
}
