package com.anunextgen.devtools.service;

import com.anunextgen.devtools.dto.ToolExecutionLogDTO;
import com.anunextgen.devtools.entity.ToolExecutionLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Tool Execution Log Service Interface
 * 
 * Defines business operations for tool execution log management.
 */
public interface ToolExecutionLogService {
    
    /**
     * Create a new tool execution log
     */
    ToolExecutionLogDTO createLog(ToolExecutionLogDTO logDTO, UUID userId, String tenantId);
    
    /**
     * Get log by ID
     */
    Optional<ToolExecutionLogDTO> getLogById(UUID id, String tenantId);
    
    /**
     * Get logs by user
     */
    List<ToolExecutionLogDTO> getLogsByUser(UUID userId, String tenantId);
    
    /**
     * Get logs by user with pagination
     */
    Page<ToolExecutionLogDTO> getLogsByUser(UUID userId, String tenantId, Pageable pageable);
    
    /**
     * Get logs by tool
     */
    List<ToolExecutionLogDTO> getLogsByTool(String toolId, String tenantId);
    
    /**
     * Get logs by tool with pagination
     */
    Page<ToolExecutionLogDTO> getLogsByTool(String toolId, String tenantId, Pageable pageable);
    
    /**
     * Get logs by tenant
     */
    List<ToolExecutionLogDTO> getLogsByTenant(String tenantId);
    
    /**
     * Get logs by tenant with pagination
     */
    Page<ToolExecutionLogDTO> getLogsByTenant(String tenantId, Pageable pageable);
    
    /**
     * Get logs by user and tool
     */
    List<ToolExecutionLogDTO> getLogsByUserAndTool(UUID userId, String toolId, String tenantId);
    
    /**
     * Get logs by user and tool with pagination
     */
    Page<ToolExecutionLogDTO> getLogsByUserAndTool(UUID userId, String toolId, String tenantId, Pageable pageable);
    
    /**
     * Get successful logs by user
     */
    List<ToolExecutionLogDTO> getSuccessfulLogsByUser(UUID userId, String tenantId);
    
    /**
     * Get failed logs by user
     */
    List<ToolExecutionLogDTO> getFailedLogsByUser(UUID userId, String tenantId);
    
    /**
     * Get logs by execution time range
     */
    List<ToolExecutionLogDTO> getLogsByExecutionTimeRange(UUID userId, String tenantId, LocalDateTime startDate, LocalDateTime endDate);
    
    /**
     * Get logs by execution time range with pagination
     */
    Page<ToolExecutionLogDTO> getLogsByExecutionTimeRange(UUID userId, String tenantId, LocalDateTime startDate, LocalDateTime endDate, Pageable pageable);
    
    /**
     * Get logs by processing time threshold
     */
    List<ToolExecutionLogDTO> getLogsByProcessingTimeThreshold(UUID userId, String tenantId, long threshold);
    
    /**
     * Get logs by input type
     */
    List<ToolExecutionLogDTO> getLogsByInputType(UUID userId, String tenantId, String inputType);
    
    /**
     * Get logs by output type
     */
    List<ToolExecutionLogDTO> getLogsByOutputType(UUID userId, String tenantId, String outputType);
    
    /**
     * Get logs by file type
     */
    List<ToolExecutionLogDTO> getLogsByFileType(UUID userId, String tenantId, String fileType);
    
    /**
     * Get logs by session ID
     */
    List<ToolExecutionLogDTO> getLogsBySessionId(String sessionId);
    
    /**
     * Get logs by tenant and execution time range
     */
    List<ToolExecutionLogDTO> getLogsByTenantAndExecutionTimeRange(String tenantId, LocalDateTime startDate, LocalDateTime endDate);
    
    /**
     * Get logs by tenant and execution time range with pagination
     */
    Page<ToolExecutionLogDTO> getLogsByTenantAndExecutionTimeRange(String tenantId, LocalDateTime startDate, LocalDateTime endDate, Pageable pageable);
    
    /**
     * Get logs by tool and success status
     */
    List<ToolExecutionLogDTO> getLogsByToolAndSuccess(String toolId, String tenantId, boolean success);
    
    /**
     * Get logs by tool and success status with pagination
     */
    Page<ToolExecutionLogDTO> getLogsByToolAndSuccess(String toolId, String tenantId, boolean success, Pageable pageable);
    
    /**
     * Get tool usage statistics by user
     */
    List<Object[]> getToolUsageStatisticsByUser(UUID userId, String tenantId);
    
    /**
     * Get tool usage statistics by tenant
     */
    List<Object[]> getToolUsageStatisticsByTenant(String tenantId);
    
    /**
     * Get daily usage statistics by user
     */
    List<Object[]> getDailyUsageStatisticsByUser(UUID userId, String tenantId, LocalDateTime startDate);
    
    /**
     * Get daily usage statistics by tenant
     */
    List<Object[]> getDailyUsageStatisticsByTenant(String tenantId, LocalDateTime startDate);
    
    /**
     * Count logs by user
     */
    long countLogsByUser(UUID userId, String tenantId);
    
    /**
     * Count logs by tenant
     */
    long countLogsByTenant(String tenantId);
    
    /**
     * Count successful logs by user
     */
    long countSuccessfulLogsByUser(UUID userId, String tenantId);
    
    /**
     * Count logs by tool
     */
    long countLogsByTool(String toolId, String tenantId);
    
    /**
     * Delete logs by user
     */
    void deleteLogsByUser(UUID userId, String tenantId);
    
    /**
     * Delete logs by tenant
     */
    void deleteLogsByTenant(String tenantId);
    
    /**
     * Delete logs older than date
     */
    void deleteLogsOlderThan(LocalDateTime cutoffDate);
    
    /**
     * Get slow execution logs
     */
    List<ToolExecutionLogDTO> getSlowExecutionLogs(String tenantId, long threshold);
    
    /**
     * Get large file logs
     */
    List<ToolExecutionLogDTO> getLargeFileLogs(String tenantId, long threshold);
    
    /**
     * Get error logs
     */
    List<ToolExecutionLogDTO> getErrorLogs(String tenantId);
    
    /**
     * Get logs by IP address
     */
    List<ToolExecutionLogDTO> getLogsByIpAddress(String ipAddress);
    
    /**
     * Get logs by user agent
     */
    List<ToolExecutionLogDTO> getLogsByUserAgent(String userAgent);
    
    /**
     * Convert entity to DTO
     */
    ToolExecutionLogDTO convertToDTO(ToolExecutionLog log);
    
    /**
     * Convert DTO to entity
     */
    ToolExecutionLog convertToEntity(ToolExecutionLogDTO logDTO, UUID userId, String tenantId);
}