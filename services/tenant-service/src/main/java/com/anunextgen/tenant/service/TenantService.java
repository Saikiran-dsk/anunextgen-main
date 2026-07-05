package com.anunextgen.tenant.service;

import com.anunextgen.tenant.controller.TenantController;
import com.anunextgen.tenant.entity.Tenant;
import com.anunextgen.tenant.repository.TenantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class TenantService {
    private final TenantRepository tenantRepository;
    private final RestTemplate restTemplate;

    @Value("${AUTH_SERVICE_URL:http://auth-service:8080}")
    private String authServiceUrl;

    @Value("${BILLING_SERVICE_URL:http://billing-service:8080}")
    private String billingServiceUrl;

    @Value("${LICENSE_SERVICE_URL:http://license-service:8080}")
    private String licenseServiceUrl;

    @Value("${NOTIFICATIONS_SERVICE_URL:http://notifications-service:8080}")
    private String notificationsServiceUrl;
    
    @Transactional
    public Tenant signup(TenantController.SignupRequest request) {
        // 1. Create Tenant
        Tenant tenant = createTenant(request);

        // 2. Create Admin User in Auth Service
        try {
            restTemplate.postForEntity(
                authServiceUrl + "/api/auth/internal/create-user",
                Map.of(
                    "name", request.getAdminName(),
                    "username", request.getAdminEmail(),
                    "password", request.getPassword(),
                    "email", request.getAdminEmail(),
                    "role", "ROLE_TENANT_ADMIN",
                    "tenantId", tenant.getId()
                ),
                Void.class
            );
        } catch (Exception e) {
            throw new RuntimeException("Failed to create admin user: " + e.getMessage());
        }

        // 3. Initiate Trial in Billing Service
        try {
            restTemplate.postForEntity(
                billingServiceUrl + "/api/billing/initiate-trial",
                Map.of(
                    "tenantId", tenant.getId(),
                    "plan", "FREE"
                ),
                Void.class
            );
        } catch (Exception e) {
            throw new RuntimeException("Failed to initiate trial: " + e.getMessage());
        }

        // 4. Create License in License Service
        try {
            restTemplate.postForEntity(
                licenseServiceUrl + "/api/licenses/trial?tenantId=" + tenant.getId(),
                null,
                Void.class
            );
        } catch (Exception e) {
            throw new RuntimeException("Failed to create license: " + e.getMessage());
        }

        // 5. Send Welcome Email via Notification Service
        try {
            restTemplate.postForEntity(
                notificationsServiceUrl + "/api/notifications/send-email",
                Map.of(
                    "to", request.getAdminEmail(),
                    "subject", "Welcome to AnuNextGen!",
                    "body", "Hello " + request.getAdminName() + ", your workspace " + request.getName() + " is ready!"
                ),
                Void.class
            );
        } catch (Exception e) {
            // Log warning but don't fail signup if notification fails
            System.err.println("Failed to send welcome email: " + e.getMessage());
        }

        return tenant;
    }

    @Transactional
    public Tenant createTenant(TenantController.SignupRequest request) {
        if (tenantRepository.existsBySubdomain(request.getSubdomain())) {
            throw new RuntimeException("Subdomain already exists");
        }

        Tenant tenant = Tenant.builder()
                .name(request.getName())
                .subdomain(request.getSubdomain())
                .plan("FREE")
                .status("TRIAL")
                .companySize(request.getCompanySize())
                .industry(request.getIndustry())
                .phone(request.getPhone())
                .address(request.getAddress())
                .city(request.getCity())
                .country(request.getCountry())
                .website(request.getWebsite())
                .build();

        return tenantRepository.save(tenant);
    }

    public Tenant getTenantBySubdomain(String subdomain) {
        return tenantRepository.findBySubdomain(subdomain)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));
    }

    public java.util.List<Tenant> listTenants() {
        return tenantRepository.findAll();
    }
}
