package com.anunextgen.devtools.repository;

import com.anunextgen.devtools.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * User Repository
 * 
 * Provides data access operations for User entities with multi-tenant support.
 */
@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
    
    /**
     * Find user by email and tenant
     */
    Optional<User> findByEmailAndTenantId(String email, String tenantId);
    
    /**
     * Find active user by email and tenant
     */
    Optional<User> findByEmailAndTenantIdAndActiveTrue(String email, String tenantId);
    
    /**
     * Find user by ID and tenant
     */
    Optional<User> findByIdAndTenantId(UUID id, String tenantId);
    
    /**
     * Find active users by tenant
     */
    List<User> findByTenantIdAndActiveTrue(String tenantId);
    
    /**
     * Find users by tenant with pagination
     */
    Page<User> findByTenantId(String tenantId, Pageable pageable);
    
    /**
     * Find active users by tenant with pagination
     */
    Page<User> findByTenantIdAndActiveTrue(String tenantId, Pageable pageable);
    
    /**
     * Find users by role
     */
    @Query("SELECT u FROM User u JOIN u.roles r WHERE r = :role AND u.tenantId = :tenantId")
    List<User> findByRoleAndTenantId(@Param("role") String role, @Param("tenantId") String tenantId);
    
    /**
     * Find users by permission
     */
    @Query("SELECT u FROM User u JOIN u.permissions p WHERE p = :permission AND u.tenantId = :tenantId")
    List<User> findByPermissionAndTenantId(@Param("permission") String permission, @Param("tenantId") String tenantId);
    
    /**
     * Find users by name containing text
     */
    @Query("SELECT u FROM User u WHERE u.name LIKE %:name% AND u.tenantId = :tenantId")
    List<User> findByNameContainingAndTenantId(@Param("name") String name, @Param("tenantId") String tenantId);
    
    /**
     * Find active users by name containing text
     */
    @Query("SELECT u FROM User u WHERE u.name LIKE %:name% AND u.tenantId = :tenantId AND u.active = true")
    List<User> findByNameContainingAndTenantIdAndActiveTrue(@Param("name") String name, @Param("tenantId") String tenantId);
    
    /**
     * Count active users by tenant
     */
    long countByTenantIdAndActiveTrue(String tenantId);
    
    /**
     * Check if user exists by email and tenant
     */
    boolean existsByEmailAndTenantId(String email, String tenantId);
    
    /**
     * Find users with recent activity (last login within days)
     */
    @Query("SELECT u FROM User u WHERE u.lastLogin >= :since AND u.tenantId = :tenantId")
    List<User> findRecentUsers(@Param("since") java.time.LocalDateTime since, @Param("tenantId") String tenantId);
    
    /**
     * Find users by tenant with custom query for analytics
     */
    @Query("SELECT new com.anunextgen.devtools.dto.UserAnalyticsDTO(" +
           "u.id, u.email, u.name, u.createdAt, u.lastLogin, " +
           "(SELECT COUNT(f) FROM Favorite f WHERE f.user = u), " +
           "(SELECT COUNT(s) FROM Snippet s WHERE s.user = u), " +
           "(SELECT COUNT(l) FROM ToolExecutionLog l WHERE l.user = u)) " +
           "FROM User u WHERE u.tenantId = :tenantId AND u.active = true")
    List<Object[]> findUserAnalyticsByTenant(@Param("tenantId") String tenantId);
    
    /**
     * Find admin users by tenant
     */
    @Query("SELECT u FROM User u WHERE u.tenantId = :tenantId AND ('ADMIN' MEMBER OF u.roles OR 'TENANT_ADMIN' MEMBER OF u.roles)")
    List<User> findAdminUsersByTenant(@Param("tenantId") String tenantId);
    
    /**
     * Find users by last login date range
     */
    @Query("SELECT u FROM User u WHERE u.lastLogin BETWEEN :startDate AND :endDate AND u.tenantId = :tenantId")
    List<User> findByLastLoginBetweenAndTenantId(
        @Param("startDate") java.time.LocalDateTime startDate,
        @Param("endDate") java.time.LocalDateTime endDate,
        @Param("tenantId") String tenantId
    );
    
    /**
     * Find users by creation date range
     */
    @Query("SELECT u FROM User u WHERE u.createdAt BETWEEN :startDate AND :endDate AND u.tenantId = :tenantId")
    List<User> findByCreatedAtBetweenAndTenantId(
        @Param("startDate") java.time.LocalDateTime startDate,
        @Param("endDate") java.time.LocalDateTime endDate,
        @Param("tenantId") String tenantId
    );
}