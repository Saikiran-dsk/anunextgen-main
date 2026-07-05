package com.anunextgen.tenant.controller;

import com.anunextgen.tenant.entity.Tenant;
import com.anunextgen.tenant.service.TenantService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tenants")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class TenantController {
    private final TenantService tenantService;

    @PostMapping("/signup")
    public ResponseEntity<Tenant> signup(@RequestBody SignupRequest request) {
        return ResponseEntity.ok(tenantService.signup(request));
    }

    @GetMapping("/{subdomain}")
    public ResponseEntity<Tenant> getTenant(@PathVariable String subdomain) {
        return ResponseEntity.ok(tenantService.getTenantBySubdomain(subdomain));
    }

    @GetMapping("/list")
    public ResponseEntity<java.util.List<Tenant>> listTenants() {
        return ResponseEntity.ok(tenantService.listTenants());
    }

    @Data
    public static class SignupRequest {
        private String name;
        private String subdomain;
        private String adminName;
        private String adminEmail;
        private String password;
        private String companySize;
        private String industry;
        private String phone;
        private String address;
        private String city;
        private String country;
        private String website;
    }
}
