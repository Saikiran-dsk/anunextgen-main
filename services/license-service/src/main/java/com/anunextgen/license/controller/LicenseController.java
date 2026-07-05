package com.anunextgen.license.controller;

import com.anunextgen.license.entity.License;
import com.anunextgen.license.service.LicenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/licenses")
@RequiredArgsConstructor
public class LicenseController {
    private final LicenseService licenseService;

    @PostMapping("/trial")
    public ResponseEntity<License> createTrial(@RequestParam String tenantId) {
        return ResponseEntity.ok(licenseService.createTrialLicense(tenantId));
    }

    @GetMapping("/{tenantId}")
    public ResponseEntity<License> getLicense(@PathVariable String tenantId) {
        return ResponseEntity.ok(licenseService.getLicenseByTenant(tenantId));
    }

    @GetMapping("/check-availability")
    public ResponseEntity<Boolean> checkAvailability(@RequestParam String tenantId) {
        return ResponseEntity.ok(licenseService.checkAvailability(tenantId));
    }

    @PostMapping("/increment-seats")
    public ResponseEntity<Void> incrementSeats(@RequestParam String tenantId) {
        licenseService.incrementSeats(tenantId);
        return ResponseEntity.ok().build();
    }
}
