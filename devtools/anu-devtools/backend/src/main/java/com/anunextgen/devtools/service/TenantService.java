package com.anunextgen.devtools.service;

import com.anunextgen.devtools.dto.TenantDTO;
import com.anunextgen.devtools.entity.Tenant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Tenant Service Interface
 * 
 * Defines business operations for tenant management.
 */
public interface TenantService {
    
    /**
     * Create a new tenant
     */
    TenantDTO createTenant(TenantDTO tenantDTO);
    
    /**
     * Get tenant by ID
     */
    Optional<TenantDTO> getTenantById(UUID id);
    
    /**
     * Get tenant by domain
     */
    Optional<TenantDTO> getTenantByDomain(String domain);
    
    /**
     * Update tenant
     */
    Optional<TenantDTO> updateTenant(UUID id, TenantDTO tenantDTO);
    
    /**
     * Delete tenant (soft delete)
     */
    boolean deleteTenant(UUID id);
    
    /**
     * Get all tenants
     */
    Page<TenantDTO> getAllTenants(Pageable pageable);
    
    /**
     * Get tenants by plan
     */
    Page<TenantDTO> getTenantsByPlan(String plan, Pageable pageable);
    
    /**
     * Get tenants by status
     */
    Page<TenantDTO> getTenantsByStatus(String status, Pageable pageable);
    
    /**
     * Search tenants by name
     */
    List<TenantDTO> searchTenantsByName(String name);
    
    /**
     * Get tenants by company name
     */
    List<TenantDTO> getTenantsByCompanyName(String companyName);
    
    /**
     * Get tenants by country
     */
    List<TenantDTO> getTenantsByCountry(String country);
    
    /**
     * Get tenants by plan and status
     */
    List<TenantDTO> getTenantsByPlanAndStatus(String plan, String status);
    
    /**
     * Get tenants with storage usage above threshold
     */
    List<TenantDTO> getTenantsByStorageUsageAboveThreshold(double threshold);
    
    /**
     * Get tenants with storage usage below threshold
     */
    List<TenantDTO> getTenantsByStorageUsageBelowThreshold(double threshold);
    
    /**
     * Get expiring tenants
     */
    List<TenantDTO> getExpiringTenants(int days);
    
    /**
     * Get tenants by creation date range
     */
    List<TenantDTO> getTenantsByCreationDateRange(LocalDateTime startDate, LocalDateTime endDate);
    
    /**
     * Get tenants by feature
     */
    List<TenantDTO> getTenantsByFeature(String feature);
    
    /**
     * Get tenants by billing email
     */
    List<TenantDTO> getTenantsByBillingEmail(String email);
    
    /**
     * Get tenants with high user count
     */
    List<TenantDTO> getTenantsByUserCountGreaterThan(int minUsers);
    
    /**
     * Activate tenant
     */
    Optional<TenantDTO> activateTenant(UUID id);
    
    /**
     * Suspend tenant
     */
    Optional<TenantDTO> suspendTenant(UUID id);
    
    /**
     * Expire tenant
     */
    Optional<TenantDTO> expireTenant(UUID id);
    
    /**
     * Update tenant storage usage
     */
    Optional<TenantDTO> updateStorageUsage(UUID id, long bytesAdded);
    
    /**
     * Update tenant user count
     */
    Optional<TenantDTO> updateUserCount(UUID id, int userCount);
    
    /**
     * Check if domain exists
     */
    boolean existsByDomain(String domain);
    
    /**
     * Get tenant usage statistics
     */
    List<Object[]> getTenantUsageStatistics();
    
    /**
     * Get tenant count by plan
     */
    List<Object[]> getTenantCountByPlan();
    
    /**
     * Get tenant count by status
     */
    List<Object[]> getTenantCountByStatus();
    
    /**
     * Convert entity to DTO
     */
    TenantDTO convertToDTO(Tenant tenant);
    
    /**
     * Convert DTO to entity
     */
    Tenant convertToEntity(TenantDTO tenantDTO);
}