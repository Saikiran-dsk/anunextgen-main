package com.anunextgen.tenant.service;

import com.anunextgen.tenant.config.RabbitMQConfig;
import com.anunextgen.tenant.entity.Organisation;
import com.anunextgen.tenant.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class TenantEventPublisher {

    private final RabbitTemplate rabbitTemplate;

    public void publishTenantRegistered(Organisation org, User owner) {
        Map<String, Object> event = Map.of(
            "orgId", org.getId(),
            "orgName", org.getName(),
            "orgSlug", org.getSlug(),
            "ownerId", owner.getId(),
            "ownerEmail", owner.getLoginEmail(),
            "plan", org.getPlan().getName()
        );
        rabbitTemplate.convertAndSend(RabbitMQConfig.TENANT_EXCHANGE, "tenant.registered", event);
    }

    public void publishTenantActivated(Organisation org) {
        Map<String, Object> event = Map.of(
            "orgId", org.getId(),
            "orgName", org.getName()
        );
        rabbitTemplate.convertAndSend(RabbitMQConfig.TENANT_EXCHANGE, "tenant.activated", event);
    }

    public void publishUserCreated(User user) {
        Map<String, Object> event = Map.of(
            "userId", user.getId(),
            "loginEmail", user.getLoginEmail(),
            "workspaceEmailTemp", user.getWorkspaceEmailTemp(),
            "orgId", user.getOrganisation().getId(),
            "role", user.getRole()
        );
        rabbitTemplate.convertAndSend(RabbitMQConfig.TENANT_EXCHANGE, "user.created", event);
    }
    
    // Additional event publishers can be added here...
}
