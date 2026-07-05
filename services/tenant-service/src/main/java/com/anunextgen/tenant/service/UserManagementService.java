package com.anunextgen.tenant.service;

import com.anunextgen.tenant.entity.Organisation;
import com.anunextgen.tenant.entity.User;
import com.anunextgen.tenant.repository.OrganisationRepository;
import com.anunextgen.tenant.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Random;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class UserManagementService {

    private final UserRepository userRepository;
    private final OrganisationRepository organisationRepository;
    private final KeycloakService keycloakService;
    private final TenantEventPublisher eventPublisher;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public User createUser(UUID orgId, String firstName, String lastName, String loginEmail, String role,
            Authentication auth) {
        Organisation org = organisationRepository.findById(orgId)
                .orElseThrow(() -> new RuntimeException("Organisation not found"));

        if (userRepository.existsByLoginEmail(loginEmail)) {
            throw new RuntimeException("Email already registered");
        }

        // Generate workspace email
        String workspaceEmail = firstName.toLowerCase() + "." + lastName.toLowerCase() + "@" + org.getSlug()
                + ".anunextgen.com";

        // Generate temp password
        String rawTempPassword = generateRandomPassword();
        String hashedTempPassword = passwordEncoder.encode(rawTempPassword);

        // Create user in DB
        User user = User.builder()
                .firstName(firstName)
                .lastName(lastName)
                .loginEmail(loginEmail)
                .role(role)
                .organisation(org)
                .status("ACTIVE")
                .workspaceEmailTemp(workspaceEmail)
                .tempPassword(hashedTempPassword)
                .tempPasswordExpiresAt(LocalDateTime.now().plusDays(7))
                .build();
        user = userRepository.save(user);

        // Create in Keycloak
        Map<String, String> attributes = Map.of(
                "org_id", orgId.toString(),
                "org_slug", org.getSlug(),
                "workspace_email", workspaceEmail,
                "role", role);
        keycloakService.createUser(loginEmail, firstName, lastName, rawTempPassword, attributes);

        // Publish event
        eventPublisher.publishUserCreated(user);

        return user;
    }

    public void suspendUser(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setStatus("SUSPENDED");
        userRepository.save(user);

        // Disable in Keycloak
        keycloakService.disableUser(user.getKeycloakId());

        // Publish event (to be implemented in publisher)
        log.info("User suspended: {}", user.getLoginEmail());
    }

    private String generateRandomPassword() {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
        Random random = new Random();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 12; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }
}
