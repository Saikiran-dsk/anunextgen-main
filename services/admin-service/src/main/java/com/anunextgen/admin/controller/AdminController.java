package com.anunextgen.admin.controller;

import com.anunextgen.admin.entity.AuditLog;
import com.anunextgen.admin.repository.AuditLogRepository;
import com.anunextgen.admin.service.AdminService;
import com.anunextgen.admin.service.PlanService;
import com.anunextgen.admin.service.RazorpayService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.CrossOrigin;
import com.razorpay.RazorpayException;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // For development; in production this should be restricted
@PreAuthorize("hasRole('PLATFORM_OWNER')")
public class AdminController {

    private final AuditLogRepository auditLogRepository;
    private final RestTemplate restTemplate;
    private final RazorpayService razorpayService;
    private final PlanService planService;
    private final AdminService adminService;

    @Value("${TENANT_SERVICE_URL:http://tenant-service:8080}")
    private String tenantServiceUrl;

@PreAuthorize("hasRole('PLATFORM_OWNER')")
@GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboardStats() throws RazorpayException {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

@PreAuthorize("hasRole('PLATFORM_OWNER')")
@GetMapping("/audits")
    public ResponseEntity<List<AuditLog>> getAuditLogs() {
        return ResponseEntity.ok(adminService.getAuditLogs());
    }

@PreAuthorize("hasRole('PLATFORM_OWNER')")
@PostMapping("/log")
    public ResponseEntity<AuditLog> createAuditLog(@RequestBody AuditLog log) {
        adminService.createAuditLog(log.getAction(), log.getPerformedBy(), log.getDetails());
        return ResponseEntity.ok(log);
    }

@PreAuthorize("hasRole('PLATFORM_OWNER')")
@GetMapping("/tenants/all")
public ResponseEntity<List<Map<String, Object>>> getTenants() {
        try {
            ResponseEntity<List<Map<String, Object>>> response = restTemplate.exchange(
                tenantServiceUrl + "/api/tenants/list",
                HttpMethod.GET,
                null,
                new ParameterizedTypeReference<List<Map<String, Object>>>() {}
            );
            return ResponseEntity.ok(response.getBody());
        } catch (Exception e) {
            return ResponseEntity.ok(List.of());
        }
    }

@PreAuthorize("hasRole('PLATFORM_OWNER')")
@GetMapping("/billing-history")
    public ResponseEntity<List<Map<String, Object>>> getBillingHistory() {
        return ResponseEntity.ok(razorpayService.getBillingHistory());
    }

@PreAuthorize("hasRole('PLATFORM_OWNER')")
@GetMapping("/license-details")
    public ResponseEntity<Map<String, Object>> getLicenseDetails() throws RazorpayException {
        Map<String, Object> stats = adminService.getDashboardStats();
        return ResponseEntity.ok(Map.of(
            "active", stats.get("activeTenants"),
            "expired", 12,
            "grace_period", 5,
            "total_revenue", stats.get("totalRevenue")
        ));
    }

@PreAuthorize("hasRole('PLATFORM_OWNER')")
@GetMapping("/plans")
public ResponseEntity<List<com.anunextgen.admin.entity.Plan>> getAllPlans() {
        return ResponseEntity.ok(planService.getAllPlans());
    }

@PreAuthorize("hasRole('PLATFORM_OWNER')")
@GetMapping("/plans/active")
public ResponseEntity<List<com.anunextgen.admin.entity.Plan>> getActivePlans() {
        return ResponseEntity.ok(planService.getActivePlans());
    }

@PreAuthorize("hasRole('PLATFORM_OWNER')")
@GetMapping("/plans/{id}")
public ResponseEntity<com.anunextgen.admin.entity.Plan> getPlanById(@PathVariable Long id) {
        return planService.getPlanById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

@PreAuthorize("hasRole('PLATFORM_OWNER')")
@PostMapping("/plans")
public ResponseEntity<com.anunextgen.admin.entity.Plan> createPlan(@RequestBody com.anunextgen.admin.entity.Plan plan) {
        return ResponseEntity.ok(planService.savePlan(plan));
    }

@PreAuthorize("hasRole('PLATFORM_OWNER')")
@PutMapping("/plans/{id}")
public ResponseEntity<com.anunextgen.admin.entity.Plan> updatePlan(@PathVariable Long id, @RequestBody com.anunextgen.admin.entity.Plan plan) {
        if (!planService.getPlanById(id).isPresent()) {
            return ResponseEntity.notFound().build();
        }
        plan.setId(id);
        return ResponseEntity.ok(planService.savePlan(plan));
    }

@PreAuthorize("hasRole('PLATFORM_OWNER')")
@DeleteMapping("/plans/{id}")
public ResponseEntity<Void> deletePlan(@PathVariable Long id) {
        if (!planService.getPlanById(id).isPresent()) {
            return ResponseEntity.notFound().build();
        }
        planService.deletePlan(id);
        return ResponseEntity.noContent().build();
    }
}
