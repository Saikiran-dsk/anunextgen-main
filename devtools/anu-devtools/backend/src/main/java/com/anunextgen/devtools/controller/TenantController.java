package com.anunextgen.devtools.controller;

import com.anunextgen.devtools.dto.TenantDTO;
import com.anunextgen.devtools.service.TenantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Tenant Controller
 * 
 * REST API endpoints for tenant management.
 */
@RestController
@RequestMapping("/api/v1/tenants")
@CrossOrigin(origins = "${cors.allowed-origins}")
public class TenantController {
    
    private final TenantService tenantService;
    
    @Autowired
    public TenantController(TenantService tenantService) {
        this.tenantService = tenantService;
    }
    
    /**
     * Create a new tenant
     */
    @PostMapping
    public ResponseEntity<TenantDTO> createTenant(@RequestBody TenantDTO tenantDTO) {
        TenantDTO createdTenant = tenantService.createTenant(tenantDTO);
        return new ResponseEntity<>(createdTenant, HttpStatus.CREATED);
    }
    
    /**
     * Get tenant by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<TenantDTO> getTenantById(@PathVariable UUID id) {
        Optional<TenantDTO> tenant = tenantService.getTenantById(id);
        return tenant.map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Get tenant by domain
     */
    @GetMapping("/domain/{domain}")
    public ResponseEntity<TenantDTO> getTenantByDomain(@PathVariable String domain) {
        Optional<TenantDTO> tenant = tenantService.getTenantByDomain(domain);
        return tenant.map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update tenant
     */
    @PutMapping("/{id}")
    public ResponseEntity<TenantDTO> updateTenant(@PathVariable UUID id,
                                                 @RequestBody TenantDTO tenantDTO) {
        Optional<TenantDTO> updatedTenant = tenantService.updateTenant(id, tenantDTO);
        return updatedTenant.map(ResponseEntity::ok)
                           .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Delete tenant (soft delete)
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTenant(@PathVariable UUID id) {
        boolean deleted = tenantService.deleteTenant(id);
        return deleted ? ResponseEntity.noContent().build() 
                      : ResponseEntity.notFound().build();
    }
    
    /**
     * Get all tenants
     */
    @GetMapping
    public ResponseEntity<Page<TenantDTO>> getAllTenants(Pageable pageable) {
        Page<TenantDTO> tenants = tenantService.getAllTenants(pageable);
        return ResponseEntity.ok(tenants);
    }
    
    /**
     * Get tenants by plan
     */
    @GetMapping("/plan/{plan}")
    public ResponseEntity<Page<TenantDTO>> getTenantsByPlan(@PathVariable String plan,
                                                           Pageable pageable) {
        Page<TenantDTO> tenants = tenantService.getTenantsByPlan(plan, pageable);
        return ResponseEntity.ok(tenants);
    }
    
    /**
     * Get tenants by status
     */
    @GetMapping("/status/{status}")
    public ResponseEntity<Page<TenantDTO>> getTenantsByStatus(@PathVariable String status,
                                                             Pageable pageable) {
        Page<TenantDTO> tenants = tenantService.getTenantsByStatus(status, pageable);
        return ResponseEntity.ok(tenants);
    }
    
    /**
     * Search tenants by name
     */
    @GetMapping("/search")
    public ResponseEntity<List<TenantDTO>> searchTenants(@RequestParam String name) {
        List<TenantDTO> tenants = tenantService.searchTenantsByName(name);
        return ResponseEntity.ok(tenants);
    }
    
    /**
     * Get tenants by company name
     */
    @GetMapping("/company/{companyName}")
    public ResponseEntity<List<TenantDTO>> getTenantsByCompanyName(@PathVariable String companyName) {
        List<TenantDTO> tenants = tenantService.getTenantsByCompanyName(companyName);
        return ResponseEntity.ok(tenants);
    }
    
    /**
     * Get tenants by country
     */
    @GetMapping("/country/{country}")
    public ResponseEntity<List<TenantDTO>> getTenantsByCountry(@PathVariable String country) {
        List<TenantDTO> tenants = tenantService.getTenantsByCountry(country);
        return ResponseEntity.ok(tenants);
    }
    
    /**
     * Get tenants by plan and status
     */
    @GetMapping("/plan/{plan}/status/{status}")
    public ResponseEntity<List<TenantDTO>> getTenantsByPlanAndStatus(@PathVariable String plan,
                                                                    @PathVariable String status) {
        List<TenantDTO> tenants = tenantService.getTenantsByPlanAndStatus(plan, status);
        return ResponseEntity.ok(tenants);
    }
    
    /**
     * Get tenants with storage usage above threshold
     */
    @GetMapping("/storage/above")
    public ResponseEntity<List<TenantDTO>> getTenantsByStorageUsageAboveThreshold(
            @RequestParam double threshold) {
        List<TenantDTO> tenants = tenantService.getTenantsByStorageUsageAboveThreshold(threshold);
        return ResponseEntity.ok(tenants);
    }
    
    /**
     * Get tenants with storage usage below threshold
     */
    @GetMapping("/storage/below")
    public ResponseEntity<List<TenantDTO>> getTenantsByStorageUsageBelowThreshold(
            @RequestParam double threshold) {
        List<TenantDTO> tenants = tenantService.getTenantsByStorageUsageBelowThreshold(threshold);
        return ResponseEntity.ok(tenants);
    }
    
    /**
     * Get expiring tenants
     */
    @GetMapping("/expiring")
    public ResponseEntity<List<TenantDTO>> getExpiringTenants(@RequestParam(defaultValue = "30") int days) {
        List<TenantDTO> tenants = tenantService.getExpiringTenants(days);
        return ResponseEntity.ok(tenants);
    }
    
    /**
     * Get tenants by creation date range
     */
    @GetMapping("/created")
    public ResponseEntity<List<TenantDTO>> getTenantsByCreationDateRange(
            @RequestParam LocalDateTime startDate,
            @RequestParam LocalDateTime endDate) {
        List<TenantDTO> tenants = tenantService.getTenantsByCreationDateRange(startDate, endDate);
        return ResponseEntity.ok(tenants);
    }
    
    /**
     * Get tenants by feature
     */
    @GetMapping("/feature/{feature}")
    public ResponseEntity<List<TenantDTO>> getTenantsByFeature(@PathVariable String feature) {
        List<TenantDTO> tenants = tenantService.getTenantsByFeature(feature);
        return ResponseEntity.ok(tenants);
    }
    
    /**
     * Get tenants by billing email
     */
    @GetMapping("/billing-email/{email}")
    public ResponseEntity<List<TenantDTO>> getTenantsByBillingEmail(@PathVariable String email) {
        List<TenantDTO> tenants = tenantService.getTenantsByBillingEmail(email);
        return ResponseEntity.ok(tenants);
    }
    
    /**
     * Get tenants with high user count
     */
    @GetMapping("/user-count/greater-than")
    public ResponseEntity<List<TenantDTO>> getTenantsByUserCountGreaterThan(
            @RequestParam int minUsers) {
        List<TenantDTO> tenants = tenantService.getTenantsByUserCountGreaterThan(minUsers);
        return ResponseEntity.ok(tenants);
    }
    
    /**
     * Activate tenant
     */
    @PostMapping("/{id}/activate")
    public ResponseEntity<TenantDTO> activateTenant(@PathVariable UUID id) {
        Optional<TenantDTO> updatedTenant = tenantService.activateTenant(id);
        return updatedTenant.map(ResponseEntity::ok)
                           .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Suspend tenant
     */
    @PostMapping("/{id}/suspend")
    public ResponseEntity<TenantDTO> suspendTenant(@PathVariable UUID id) {
        Optional<TenantDTO> updatedTenant = tenantService.suspendTenant(id);
        return updatedTenant.map(ResponseEntity::ok)
                           .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Expire tenant
     */
    @PostMapping("/{id}/expire")
    public ResponseEntity<TenantDTO> expireTenant(@PathVariable UUID id) {
        Optional<TenantDTO> updatedTenant = tenantService.expireTenant(id);
        return updatedTenant.map(ResponseEntity::ok)
                           .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update tenant storage usage
     */
    @PostMapping("/{id}/storage")
    public ResponseEntity<TenantDTO> updateStorageUsage(@PathVariable UUID id,
                                                       @RequestParam long bytesAdded) {
        Optional<TenantDTO> updatedTenant = tenantService.updateStorageUsage(id, bytesAdded);
        return updatedTenant.map(ResponseEntity::ok)
                           .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update tenant user count
     */
    @PostMapping("/{id}/user-count")
    public ResponseEntity<TenantDTO> updateUserCount(@PathVariable UUID id,
                                                    @RequestParam int userCount) {
        Optional<TenantDTO> updatedTenant = tenantService.updateUserCount(id, userCount);
        return updatedTenant.map(ResponseEntity::ok)
                           .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Get tenant usage statistics
     */
    @GetMapping("/usage-statistics")
    public ResponseEntity<List<Object[]>> getTenantUsageStatistics() {
        List<Object[]> statistics = tenantService.getTenantUsageStatistics();
        return ResponseEntity.ok(statistics);
    }
    
    /**
     * Get tenant count by plan
     */
    @GetMapping("/count-by-plan")
    public ResponseEntity<List<Object[]>> getTenantCountByPlan() {
        List<Object[]> counts = tenantService.getTenantCountByPlan();
        return ResponseEntity.ok(counts);
    }
    
    /**
     * Get tenant count by status
     */
    @GetMapping("/count-by-status")
    public ResponseEntity<List<Object[]>> getTenantCountByStatus() {
        List<Object[]> counts = tenantService.getTenantCountByStatus();
        return ResponseEntity.ok(counts);
    }
}