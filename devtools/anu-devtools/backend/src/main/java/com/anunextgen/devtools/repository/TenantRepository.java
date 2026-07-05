package com.anunextgen.devtools.repository;

import com.anunextgen.devtools.entity.Tenant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Tenant Repository
 * 
 * Provides data access operations for Tenant entities.
 */
@Repository
public interface TenantRepository extends JpaRepository<Tenant, UUID> {
    
    /**
     * Find tenant by domain
     */
    Optional<Tenant> findByDomain(String domain);
    
    /**
     * Find tenant by ID
     */
    Optional<Tenant> findById(UUID id);
    
    /**
     * Check if domain exists
     */
    boolean existsByDomain(String domain);
    
    /**
     * Find tenants by plan
     */
    List<Tenant> findByPlan(String plan);
    
    /**
     * Find active tenants
     */
    List<Tenant> findByStatus(String status);
    
    /**
     * Find tenants by status with pagination
     */
    Page<Tenant> findByStatus(String status, Pageable pageable);
    
    /**
     * Find tenants by plan with pagination
     */
    Page<Tenant> findByPlan(String plan, Pageable pageable);
    
    /**
     * Find tenants by name containing text
     */
    @Query("SELECT t FROM Tenant t WHERE t.name LIKE %:name%")
    List<Tenant> findByNameContaining(@Param("name") String name);
    
    /**
     * Find tenants by company name
     */
    @Query("SELECT t FROM Tenant t WHERE t.companyName = :companyName")
    List<Tenant> findByCompanyName(@Param("companyName") String companyName);
    
    /**
     * Find tenants by country
     */
    @Query("SELECT t FROM Tenant t WHERE t.country = :country")
    List<Tenant> findByCountry(@Param("country") String country);
    
    /**
     * Find tenants by plan and status
     */
    @Query("SELECT t FROM Tenant t WHERE t.plan = :plan AND t.status = :status")
    List<Tenant> findByPlanAndStatus(@Param("plan") String plan, @Param("status") String status);
    
    /**
     * Find tenants with storage usage above threshold
     */
    @Query("SELECT t FROM Tenant t WHERE (t.storageUsed * 100.0 / t.storageQuota) > :threshold")
    List<Tenant> findByStorageUsageAboveThreshold(@Param("threshold") double threshold);
    
    /**
     * Find tenants expiring within days
     */
    @Query("SELECT t FROM Tenant t WHERE t.expiresAt BETWEEN :startDate AND :endDate")
    List<Tenant> findExpiringTenants(
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate
    );
    
    /**
     * Find tenants created within date range
     */
    @Query("SELECT t FROM Tenant t WHERE t.createdAt BETWEEN :startDate AND :endDate")
    List<Tenant> findByCreatedAtBetween(
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate
    );
    
    /**
     * Find tenants by feature
     */
    @Query("SELECT t FROM Tenant t WHERE :feature MEMBER OF t.features")
    List<Tenant> findByFeature(@Param("feature") String feature);
    
    /**
     * Count tenants by plan
     */
    @Query("SELECT t.plan, COUNT(t) FROM Tenant t GROUP BY t.plan")
    List<Object[]> countTenantsByPlan();
    
    /**
     * Count tenants by status
     */
    @Query("SELECT t.status, COUNT(t) FROM Tenant t GROUP BY t.status")
    List<Object[]> countTenantsByStatus();
    
    /**
     * Get tenant usage statistics
     */
    @Query("SELECT new com.anunextgen.devtools.dto.TenantUsageDTO(" +
           "t.id, t.name, t.userCount, t.storageUsed, t.storageQuota, " +
           "(SELECT COUNT(u) FROM User u WHERE u.tenantId = t.domain), " +
           "(SELECT COUNT(l) FROM ToolExecutionLog l WHERE l.tenantId = t.domain)) " +
           "FROM Tenant t")
    List<Object[]> getTenantUsageStatistics();
    
    /**
     * Find tenants with high user count
     */
    @Query("SELECT t FROM Tenant t WHERE t.userCount > :minUsers")
    List<Tenant> findByUserCountGreaterThan(@Param("minUsers") int minUsers);
    
    /**
     * Find tenants with low storage usage
     */
    @Query("SELECT t FROM Tenant t WHERE (t.storageUsed * 100.0 / t.storageQuota) < :threshold")
    List<Tenant> findByStorageUsageBelowThreshold(@Param("threshold") double threshold);
    
    /**
     * Find tenants by billing email
     */
    @Query("SELECT t FROM Tenant t WHERE t.billingEmail = :email")
    List<Tenant> findByBillingEmail(@Param("email") String email);
}