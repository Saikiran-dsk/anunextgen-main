package com.anunextgen.tenant.controller;

import com.anunextgen.tenant.entity.Organisation;
import com.anunextgen.tenant.repository.OrganisationRepository;
import com.anunextgen.tenant.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/platform")
@RequiredArgsConstructor
public class PlatformAdminController {

    private final OrganisationRepository organisationRepository;
    private final UserRepository userRepository;

    @GetMapping("/tenants")
    @PreAuthorize("hasAnyRole('PLATFORM_OWNER', 'PLATFORM_ADMIN')")
    public ResponseEntity<List<Organisation>> listAllTenants() {
        return ResponseEntity.ok(organisationRepository.findAll());
    }

    @PostMapping("/tenants/{orgId}/suspend")
    @PreAuthorize("hasAnyRole('PLATFORM_OWNER', 'PLATFORM_ADMIN')")
    public ResponseEntity<Void> suspendTenant(@PathVariable UUID orgId) {
        Organisation org = organisationRepository.findById(orgId)
                .orElseThrow(() -> new RuntimeException("Organisation not found"));
        org.setStatus("SUSPENDED");
        organisationRepository.save(org);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('PLATFORM_OWNER', 'PLATFORM_ADMIN')")
    public ResponseEntity<Map<String, Object>> getStats() {
        long totalOrgs = organisationRepository.count();
        long totalUsers = userRepository.count();
        return ResponseEntity.ok(Map.of(
            "totalOrgs", totalOrgs,
            "totalUsers", totalUsers,
            "activeOrgs", totalOrgs, // Simple for now
            "trialOrgs", totalOrgs,
            "revenueMonthly", 0.00
        ));
    }
}
