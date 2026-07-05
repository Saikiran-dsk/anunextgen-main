package com.anunextgen.devtools.repository;

import com.anunextgen.devtools.entity.ToolExecutionLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * ToolExecutionLog Repository
 * 
 * Provides data access operations for ToolExecutionLog entities.
 */
@Repository
public interface ToolExecutionLogRepository extends JpaRepository<ToolExecutionLog, UUID> {
    
    /**
     * Find logs by user
     */
    List<ToolExecutionLog> findByUserOrderByExecutionTimeDesc(User user);
    
    /**
     * Find logs by user with pagination
     */
    Page<ToolExecutionLog> findByUserOrderByExecutionTimeDesc(User user, Pageable pageable);
    
    /**
     * Find logs by tool
     */
    List<ToolExecutionLog> findByToolIdOrderByExecutionTimeDesc(String toolId);
    
    /**
     * Find logs by tool with pagination
     */
    Page<ToolExecutionLog> findByToolIdOrderByExecutionTimeDesc(String toolId, Pageable pageable);
    
    /**
     * Find logs by tenant
     */
    List<ToolExecutionLog> findByTenantIdOrderByExecutionTimeDesc(String tenantId);
    
    /**
     * Find logs by tenant with pagination
     */
    Page<ToolExecutionLog> findByTenantIdOrderByExecutionTimeDesc(String tenantId, Pageable pageable);
    
    /**
     * Find logs by user and tool
     */
    List<ToolExecutionLog> findByUserAndToolIdOrderByExecutionTimeDesc(User user, String toolId);
    
    /**
     * Find logs by user and tool with pagination
     */
    Page<ToolExecutionLog> findByUserAndToolIdOrderByExecutionTimeDesc(User user, String toolId, Pageable pageable);
    
    /**
     * Find successful logs by user
     */
    List<ToolExecutionLog> findByUserAndSuccessOrderByExecutionTimeDesc(User user, boolean success);
    
    /**
     * Find failed logs by user
     */
    List<ToolExecutionLog> findByUserAndSuccessFalseOrderByExecutionTimeDesc(User user);
    
    /**
     * Find logs by execution time range
     */
    @Query("SELECT l FROM ToolExecutionLog l WHERE l.executionTime BETWEEN :startDate AND :endDate AND l.user = :user")
    List<ToolExecutionLog> findByExecutionTimeBetweenAndUser(
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate,
        @Param("user") User user
    );
    
    /**
     * Find logs by execution time range with pagination
     */
    @Query("SELECT l FROM ToolExecutionLog l WHERE l.executionTime BETWEEN :startDate AND :endDate AND l.user = :user")
    Page<ToolExecutionLog> findByExecutionTimeBetweenAndUser(
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate,
        @Param("user") User user,
        Pageable pageable
    );
    
    /**
     * Find logs by processing time threshold
     */
    @Query("SELECT l FROM ToolExecutionLog l WHERE l.processingTime > :threshold AND l.user = :user")
    List<ToolExecutionLog> findByProcessingTimeGreaterThanAndUser(@Param("threshold") long threshold, @Param("user") User user);
    
    /**
     * Find logs by input type
     */
    @Query("SELECT l FROM ToolExecutionLog l WHERE l.inputType = :inputType AND l.user = :user")
    List<ToolExecutionLog> findByInputTypeAndUser(@Param("inputType") String inputType, @Param("user") User user);
    
    /**
     * Find logs by output type
     */
    @Query("SELECT l FROM ToolExecutionLog l WHERE l.outputType = :outputType AND l.user = :user")
    List<ToolExecutionLog> findByOutputTypeAndUser(@Param("outputType") String outputType, @Param("user") User user);
    
    /**
     * Find logs by file type
     */
    @Query("SELECT l FROM ToolExecutionLog l WHERE l.fileType = :fileType AND l.user = :user")
    List<ToolExecutionLog> findByFileTypeAndUser(@Param("fileType") String fileType, @Param("user") User user);
    
    /**
     * Find logs by session ID
     */
    List<ToolExecutionLog> findBySessionId(String sessionId);
    
    /**
     * Find logs by tenant and execution time range
     */
    @Query("SELECT l FROM ToolExecutionLog l WHERE l.tenantId = :tenantId AND l.executionTime BETWEEN :startDate AND :endDate")
    List<ToolExecutionLog> findByTenantIdAndExecutionTimeBetween(
        @Param("tenantId") String tenantId,
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate
    );
    
    /**
     * Find logs by tenant and execution time range with pagination
     */
    @Query("SELECT l FROM ToolExecutionLog l WHERE l.tenantId = :tenantId AND l.executionTime BETWEEN :startDate AND :endDate")
    Page<ToolExecutionLog> findByTenantIdAndExecutionTimeBetween(
        @Param("tenantId") String tenantId,
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate,
        Pageable pageable
    );
    
    /**
     * Find logs by tool and success status
     */
    @Query("SELECT l FROM ToolExecutionLog l WHERE l.toolId = :toolId AND l.success = :success")
    List<ToolExecutionLog> findByToolIdAndSuccess(@Param("toolId") String toolId, @Param("success") boolean success);
    
    /**
     * Find logs by tool and success status with pagination
     */
    @Query("SELECT l FROM ToolExecutionLog l WHERE l.toolId = :toolId AND l.success = :success")
    Page<ToolExecutionLog> findByToolIdAndSuccess(@Param("toolId") String toolId, @Param("success") boolean success, Pageable pageable);
    
    /**
     * Get tool usage statistics
     */
    @Query("SELECT l.toolId, COUNT(l), SUM(CASE WHEN l.success = true THEN 1 ELSE 0 END), AVG(l.processingTime) " +
           "FROM ToolExecutionLog l WHERE l.user = :user GROUP BY l.toolId ORDER BY COUNT(l) DESC")
    List<Object[]> getToolUsageStatisticsByUser(@Param("user") User user);
    
    /**
     * Get tool usage statistics by tenant
     */
    @Query("SELECT l.toolId, COUNT(l), SUM(CASE WHEN l.success = true THEN 1 ELSE 0 END), AVG(l.processingTime) " +
           "FROM ToolExecutionLog l WHERE l.tenantId = :tenantId GROUP BY l.toolId ORDER BY COUNT(l) DESC")
    List<Object[]> getToolUsageStatisticsByTenant(@Param("tenantId") String tenantId);
    
    /**
     * Get daily usage statistics
     */
    @Query("SELECT DATE(l.executionTime), COUNT(l), SUM(CASE WHEN l.success = true THEN 1 ELSE 0 END) " +
           "FROM ToolExecutionLog l WHERE l.user = :user AND l.executionTime >= :startDate GROUP BY DATE(l.executionTime) ORDER BY DATE(l.executionTime)")
    List<Object[]> getDailyUsageStatisticsByUser(@Param("user") User user, @Param("startDate") LocalDateTime startDate);
    
    /**
     * Get daily usage statistics by tenant
     */
    @Query("SELECT DATE(l.executionTime), COUNT(l), SUM(CASE WHEN l.success = true THEN 1 ELSE 0 END) " +
           "FROM ToolExecutionLog l WHERE l.tenantId = :tenantId AND l.executionTime >= :startDate GROUP BY DATE(l.executionTime) ORDER BY DATE(l.executionTime)")
    List<Object[]> getDailyUsageStatisticsByTenant(@Param("tenantId") String tenantId, @Param("startDate") LocalDateTime startDate);
    
    /**
     * Count logs by user
     */
    long countByUser(User user);
    
    /**
     * Count logs by tenant
     */
    long countByTenantId(String tenantId);
    
    /**
     * Count successful logs by user
     */
    long countByUserAndSuccess(User user, boolean success);
    
    /**
     * Count logs by tool
     */
    long countByToolId(String toolId);
    
    /**
     * Delete logs by user
     */
    void deleteByUser(User user);
    
    /**
     * Delete logs by tenant
     */
    void deleteByTenantId(String tenantId);
    
    /**
     * Delete logs older than date
     */
    @Query("DELETE FROM ToolExecutionLog l WHERE l.executionTime < :cutoffDate")
    void deleteByExecutionTimeBefore(@Param("cutoffDate") LocalDateTime cutoffDate);
}