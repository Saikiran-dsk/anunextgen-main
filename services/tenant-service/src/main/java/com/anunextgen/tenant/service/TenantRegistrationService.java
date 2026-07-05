package com.anunextgen.tenant.service;

import com.anunextgen.tenant.dto.RegistrationRequest;
import com.anunextgen.tenant.dto.RegistrationResponse;
import com.anunextgen.tenant.entity.*;
import com.anunextgen.tenant.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import reactor.core.publisher.Mono;

@Service
@RequiredArgsConstructor
public class TenantRegistrationService {

    private final PlanRepository planRepository;
    private final OrganisationRepository organisationRepository;
    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final EmailVerificationTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final KeycloakService keycloakService;
    private final EmailService emailService;
    private final TenantEventPublisher eventPublisher;

    @Value("${platform.base-url:http://localhost:8080}")
    private String platformBaseUrl;

    @Transactional
    public RegistrationResponse registerTenant(RegistrationRequest request) {
        System.out.println("[ONBOARDING] Starting registration for: " + request.getOrganisationName());

        // STEP 1: Validate tenant domain uniqueness
        if (tenantRepository.existsBySubdomain(request.getSubdomain())) {
            throw new RuntimeException("Subdomain already taken: " + request.getSubdomain());
        }
        if (userRepository.existsByLoginEmail(request.getLoginEmail())) {
            throw new RuntimeException("Email already registered: " + request.getLoginEmail());
        }
        Plan plan = planRepository.findByName(request.getPlan())
                .orElseThrow(() -> new RuntimeException("Invalid plan: " + request.getPlan()));

        // STEP 2: Create tenant record in the tenant database
        Tenant tenant = Tenant.builder()
                .name(request.getOrganisationName())
                .subdomain(request.getSubdomain())
                .plan(plan.getName())
                .status("PENDING")
                .build();
        tenant = tenantRepository.save(tenant);
        System.out.println("[ONBOARDING] Created tenant record: " + tenant.getId());

        // STEP 3: Provision tenant realm in Keycloak
        String realmName = request.getSubdomain();
        keycloakService.createRealm(realmName).block();
        System.out.println("[ONBOARDING] Provisioned Keycloak realm: " + realmName);

        // STEP 3.5: Provision Clients and Roles
        provisionKeycloakClients(realmName).block();
        provisionKeycloakRoles(realmName).block();
        System.out.println("[ONBOARDING] Provisioned Clients and Roles in realm: " + realmName);

        // STEP 4: Create tenant admin user in Keycloak
        String rawPassword = request.getPassword();
        keycloakService.createAdminUserInRealm(realmName, request.getLoginEmail(), request.getFirstName(), request.getLastName(), rawPassword).block();
        keycloakService.addRealmRoleToUser(realmName, request.getLoginEmail(), "TENANT_OWNER").block();
        System.out.println("[ONBOARDING] Created admin user and assigned TENANT_OWNER role in realm: " + realmName);

        // STEP 5: Create Organisation & User local records
        String slug = request.getSubdomain(); // Use subdomain as slug
        Organisation org = Organisation.builder()
                .name(request.getOrganisationName())
                .slug(slug)
                .plan(plan)
                .status("ACTIVE")
                .trialEndsAt(plan.getIsTrial() ? LocalDateTime.now().plusDays(plan.getTrialDays()) : null)
                .billingEmail(request.getLoginEmail())
                .build();
        org = organisationRepository.save(org);

        String workspaceEmailTemp = request.getFirstName().toLowerCase() + "@" + request.getSubdomain() + ".anunextgen.com";
        String hashedPassword = passwordEncoder.encode(rawPassword);

        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .loginEmail(request.getLoginEmail())
                .role("TENANT_OWNER")
                .organisation(org)
                .status("ACTIVE")
                .workspaceEmailTemp(workspaceEmailTemp)
                .tempPassword(hashedPassword)
                .tempPasswordExpiresAt(LocalDateTime.now().plusDays(7))
                .build();
        user = userRepository.save(user);

        // STEP 6: Maintain tenant status (PENDING -> ACTIVE)
        tenant.setStatus("ACTIVE");
        tenantRepository.save(tenant);
        System.out.println("[ONBOARDING] Tenant status updated to ACTIVE");

        // STEP 7: Send welcome email with tenant login link
        String loginUrl = "https://" + request.getSubdomain() + ".anunextgen.com/login";
        emailService.sendWelcomeEmail(user.getLoginEmail(), user.getFirstName(), org.getName(), loginUrl);
        System.out.println("[ONBOARDING] Sent welcome email to: " + user.getLoginEmail());

        // STEP 8: Publish events
        eventPublisher.publishTenantRegistered(org, user);

        // Return response with redirect link
        return RegistrationResponse.builder()
                .success(true)
                .message("Registration successful. Redirecting to your workspace.")
                .orgSlug(slug)
                .loginEmail(user.getLoginEmail())
                .workspaceEmailTemp(workspaceEmailTemp)
                .build();
    }

    @Transactional
    public String verifyEmail(String tokenString) {
        EmailVerificationToken token = tokenRepository.findByToken(tokenString)
                .orElseThrow(() -> new RuntimeException("Invalid token"));

        if (token.getUsed()) {
            throw new RuntimeException("Token already used");
        }
        if (token.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Token expired");
        }

        token.setUsed(true);
        tokenRepository.save(token);

        User user = token.getUser();
        user.setEmailVerified(true);
        user.setStatus("ACTIVE");
        userRepository.save(user);

        Organisation org = user.getOrganisation();
        org.setStatus("ACTIVE");
        organisationRepository.save(org);

        // Update Keycloak
        keycloakService.verifyEmail(user.getKeycloakId());

        // Send "You're all set!" email
        emailService.sendEmail(user.getLoginEmail(), "Your account is active!",
                "<h1>You're all set!</h1><p>Your workspace is now active. You can login at " + platformBaseUrl
                        + "</p>");

        return "/onboarding?token=" + tokenString;
    }

    private String generateSlug(String name) {
        String baseSlug = name.toLowerCase().replaceAll("[^a-z0-9]", "-").replaceAll("-+", "-").replaceAll("^-|-$", "");
        String slug = baseSlug;
        int count = 1;
        while (organisationRepository.existsBySlug(slug)) {
            slug = baseSlug + "-" + (++count);
        }
        return slug;
    }

    private Mono<Void> provisionKeycloakClients(String realmName) {
        // mfe-shell client for Shell App (port 5000)
        Map<String, Object> mfeShell = Map.of(
            "clientId", "mfe-shell",
            "enabled", true,
            "publicClient", true,
            "directAccessGrantsEnabled", true,
            "rootUrl", "http://localhost:5000",
            "baseUrl", "/",
            "redirectUris", List.of("http://localhost:5000/*", "http://localhost:3002/*"),
            "webOrigins", List.of("*"),
            "fullScopeAllowed", true
        );
        
        // marketing-app client for Marketing App (port 3000)
        Map<String, Object> marketingApp = Map.of(
            "clientId", "marketing-app",
            "enabled", true,
            "publicClient", true,
            "directAccessGrantsEnabled", true,
            "rootUrl", "http://localhost:3000",
            "baseUrl", "/",
            "redirectUris", List.of("http://localhost:3000/*"),
            "webOrigins", List.of("*"),
            "fullScopeAllowed", true
        );

        // admin-console client for Admin Console (port 3001)
        Map<String, Object> adminConsole = Map.of(
            "clientId", "admin-console",
            "enabled", true,
            "publicClient", true,
            "directAccessGrantsEnabled", true,
            "rootUrl", "http://localhost:3001",
            "baseUrl", "/",
            "redirectUris", List.of("http://localhost:3001/*"),
            "webOrigins", List.of("*"),
            "fullScopeAllowed", true
        );

        return keycloakService.createClientInRealm(realmName, mfeShell)
            .then(keycloakService.createClientInRealm(realmName, marketingApp))
            .then(keycloakService.createClientInRealm(realmName, adminConsole));
    }

    private Mono<Void> provisionKeycloakRoles(String realmName) {
        return keycloakService.createRoleInRealm(realmName, "USER")
            .then(keycloakService.createRoleInRealm(realmName, "TENANT_ADMIN"))
            .then(keycloakService.createRoleInRealm(realmName, "TENANT_OWNER"));
    }
}
