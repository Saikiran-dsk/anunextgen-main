package com.anunextgen.license.service;

import com.anunextgen.license.entity.License;
import com.anunextgen.license.repository.LicenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class LicenseService {
    private final LicenseRepository licenseRepository;

    @Transactional
    public License createTrialLicense(String tenantId) {
        License license = License.builder()
                .tenantId(tenantId)
                .plan("TRIAL")
                .totalSeats(10) // Default trial seats
                .usedSeats(1) // Admin user
                .build();
        return licenseRepository.save(license);
    }

    public License getLicenseByTenant(String tenantId) {
        return licenseRepository.findByTenantId(tenantId)
                .orElseThrow(() -> new RuntimeException("License not found for tenant: " + tenantId));
    }

    public boolean checkAvailability(String tenantId) {
        License license = getLicenseByTenant(tenantId);
        return license.getUsedSeats() < license.getTotalSeats();
    }

    @Transactional
    public void incrementSeats(String tenantId) {
        License license = getLicenseByTenant(tenantId);
        if (license.getUsedSeats() >= license.getTotalSeats()) {
            throw new RuntimeException("License seat limit reached");
        }
        license.setUsedSeats(license.getUsedSeats() + 1);
        licenseRepository.save(license);
    }
}
