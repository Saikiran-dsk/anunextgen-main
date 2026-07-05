package com.anunextgen.devtools.controller;

import com.anunextgen.devtools.dto.ToolExecutionLogDTO;
import com.anunextgen.devtools.service.ToolExecutionLogService;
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
 * Tool Execution Log Controller
 * 
 * REST API endpoints for tool execution log management.
 */
@RestController
@RequestMapping("/api/v1/tool-logs")
@CrossOrigin(origins = "${cors.allowed-origins}")
public class ToolExecutionLogController {
    
    private final ToolExecutionLogService toolExecutionLogService;
    
    @Autowired
    public ToolExecutionLogController(ToolExecutionLogService toolExecutionLogService) {
        this.toolExecutionLogService = toolExecutionLogService;
    }
    
    /**
     * Create a new tool execution log
     */
    @PostMapping
    public ResponseEntity<ToolExecutionLogDTO> createLog(@RequestBody ToolExecutionLogDTO logDTO,
                                                        @RequestHeader("X-User-ID") UUID userId,
                                                        @RequestHeader("X-Tenant-ID") String tenantId) {
        ToolExecutionLogDTO createdLog = toolExecutionLogService.createLog(logDTO, userId, tenantId);
        return new ResponseEntity<>(createdLog, HttpStatus.CREATED);
    }
    
    /**
     * Get log by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<ToolExecutionLogDTO> getLogById(@PathVariable UUID id,
                                                         @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<ToolExecutionLogDTO> log = toolExecutionLogService.getLogById(id, tenantId);
        return log.map(ResponseEntity::ok)
                 .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Get logs by user
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ToolExecutionLogDTO>> getLogsByUser(@PathVariable UUID userId,
                                                                  @RequestHeader("X-Tenant-ID") String tenantId) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByUser(userId, tenantId);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by user with pagination
     */
    @GetMapping("/user/{userId}/page")
    public ResponseEntity<Page<ToolExecutionLogDTO>> getLogsByUserWithPagination(@PathVariable UUID userId,
                                                                                @RequestHeader("X-Tenant-ID") String tenantId,
                                                                                Pageable pageable) {
        Page<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByUser(userId, tenantId, pageable);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by tool
     */
    @GetMapping("/tool/{toolId}")
    public ResponseEntity<List<ToolExecutionLogDTO>> getLogsByTool(@PathVariable String toolId,
                                                                  @RequestHeader("X-Tenant-ID") String tenantId) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByTool(toolId, tenantId);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by tool with pagination
     */
    @GetMapping("/tool/{toolId}/page")
    public ResponseEntity<Page<ToolExecutionLogDTO>> getLogsByToolWithPagination(@PathVariable String toolId,
                                                                                @RequestHeader("X-Tenant-ID") String tenantId,
                                                                                Pageable pageable) {
        Page<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByTool(toolId, tenantId, pageable);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by tenant
     */
    @GetMapping("/tenant")
    public ResponseEntity<List<ToolExecutionLogDTO>> getLogsByTenant(@RequestHeader("X-Tenant-ID") String tenantId) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByTenant(tenantId);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by tenant with pagination
     */
    @GetMapping("/tenant/page")
    public ResponseEntity<Page<ToolExecutionLogDTO>> getLogsByTenantWithPagination(@RequestHeader("X-Tenant-ID") String tenantId,
                                                                                  Pageable pageable) {
        Page<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByTenant(tenantId, pageable);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by user and tool
     */
    @GetMapping("/user/{userId}/tool/{toolId}")
    public ResponseEntity<List<ToolExecutionLogDTO>> getLogsByUserAndTool(@PathVariable UUID userId,
                                                                         @PathVariable String toolId,
                                                                         @RequestHeader("X-Tenant-ID") String tenantId) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByUserAndTool(userId, toolId, tenantId);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by user and tool with pagination
     */
    @GetMapping("/user/{userId}/tool/{toolId}/page")
    public ResponseEntity<Page<ToolExecutionLogDTO>> getLogsByUserAndToolWithPagination(@PathVariable UUID userId,
                                                                                       @PathVariable String toolId,
                                                                                       @RequestHeader("X-Tenant-ID") String tenantId,
                                                                                       Pageable pageable) {
        Page<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByUserAndTool(userId, toolId, tenantId, pageable);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get successful logs by user
     */
    @GetMapping("/user/{userId}/successful")
    public ResponseEntity<List<ToolExecutionLogDTO>> getSuccessfulLogsByUser(@PathVariable UUID userId,
                                                                            @RequestHeader("X-Tenant-ID") String tenantId) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getSuccessfulLogsByUser(userId, tenantId);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get failed logs by user
     */
    @GetMapping("/user/{userId}/failed")
    public ResponseEntity<List<ToolExecutionLogDTO>> getFailedLogsByUser(@PathVariable UUID userId,
                                                                        @RequestHeader("X-Tenant-ID") String tenantId) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getFailedLogsByUser(userId, tenantId);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by execution time range
     */
    @GetMapping("/user/{userId}/execution-time")
    public ResponseEntity<List<ToolExecutionLogDTO>> getLogsByExecutionTimeRange(@PathVariable UUID userId,
                                                                                @RequestHeader("X-Tenant-ID") String tenantId,
                                                                                @RequestParam LocalDateTime startDate,
                                                                                @RequestParam LocalDateTime endDate) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByExecutionTimeRange(userId, tenantId, startDate, endDate);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by execution time range with pagination
     */
    @GetMapping("/user/{userId}/execution-time/page")
    public ResponseEntity<Page<ToolExecutionLogDTO>> getLogsByExecutionTimeRangeWithPagination(@PathVariable UUID userId,
                                                                                              @RequestHeader("X-Tenant-ID") String tenantId,
                                                                                              @RequestParam LocalDateTime startDate,
                                                                                              @RequestParam LocalDateTime endDate,
                                                                                              Pageable pageable) {
        Page<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByExecutionTimeRange(userId, tenantId, startDate, endDate, pageable);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by processing time threshold
     */
    @GetMapping("/user/{userId}/processing-time")
    public ResponseEntity<List<ToolExecutionLogDTO>> getLogsByProcessingTimeThreshold(@PathVariable UUID userId,
                                                                                    @RequestHeader("X-Tenant-ID") String tenantId,
                                                                                    @RequestParam long threshold) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByProcessingTimeThreshold(userId, tenantId, threshold);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by input type
     */
    @GetMapping("/user/{userId}/input-type/{inputType}")
    public ResponseEntity<List<ToolExecutionLogDTO>> getLogsByInputType(@PathVariable UUID userId,
                                                                       @PathVariable String inputType,
                                                                       @RequestHeader("X-Tenant-ID") String tenantId) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByInputType(userId, tenantId, inputType);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by output type
     */
    @GetMapping("/user/{userId}/output-type/{outputType}")
    public ResponseEntity<List<ToolExecutionLogDTO>> getLogsByOutputType(@PathVariable UUID userId,
                                                                        @PathVariable String outputType,
                                                                        @RequestHeader("X-Tenant-ID") String tenantId) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByOutputType(userId, tenantId, outputType);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by file type
     */
    @GetMapping("/user/{userId}/file-type/{fileType}")
    public ResponseEntity<List<ToolExecutionLogDTO>> getLogsByFileType(@PathVariable UUID userId,
                                                                      @PathVariable String fileType,
                                                                      @RequestHeader("X-Tenant-ID") String tenantId) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByFileType(userId, tenantId, fileType);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by session ID
     */
    @GetMapping("/session/{sessionId}")
    public ResponseEntity<List<ToolExecutionLogDTO>> getLogsBySessionId(@PathVariable String sessionId) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsBySessionId(sessionId);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by tenant and execution time range
     */
    @GetMapping("/tenant/execution-time")
    public ResponseEntity<List<ToolExecutionLogDTO>> getLogsByTenantAndExecutionTimeRange(@RequestHeader("X-Tenant-ID") String tenantId,
                                                                                         @RequestParam LocalDateTime startDate,
                                                                                         @RequestParam LocalDateTime endDate) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByTenantAndExecutionTimeRange(tenantId, startDate, endDate);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by tenant and execution time range with pagination
     */
    @GetMapping("/tenant/execution-time/page")
    public ResponseEntity<Page<ToolExecutionLogDTO>> getLogsByTenantAndExecutionTimeRangeWithPagination(@RequestHeader("X-Tenant-ID") String tenantId,
                                                                                                       @RequestParam LocalDateTime startDate,
                                                                                                       @RequestParam LocalDateTime endDate,
                                                                                                       Pageable pageable) {
        Page<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByTenantAndExecutionTimeRange(tenantId, startDate, endDate, pageable);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by tool and success status
     */
    @GetMapping("/tool/{toolId}/success/{success}")
    public ResponseEntity<List<ToolExecutionLogDTO>> getLogsByToolAndSuccess(@PathVariable String toolId,
                                                                            @PathVariable boolean success,
                                                                            @RequestHeader("X-Tenant-ID") String tenantId) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByToolAndSuccess(toolId, tenantId, success);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by tool and success status with pagination
     */
    @GetMapping("/tool/{toolId}/success/{success}/page")
    public ResponseEntity<Page<ToolExecutionLogDTO>> getLogsByToolAndSuccessWithPagination(@PathVariable String toolId,
                                                                                          @PathVariable boolean success,
                                                                                          @RequestHeader("X-Tenant-ID") String tenantId,
                                                                                          Pageable pageable) {
        Page<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByToolAndSuccess(toolId, tenantId, success, pageable);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get tool usage statistics by user
     */
    @GetMapping("/user/{userId}/usage-statistics")
    public ResponseEntity<List<Object[]>> getToolUsageStatisticsByUser(@PathVariable UUID userId,
                                                                      @RequestHeader("X-Tenant-ID") String tenantId) {
        List<Object[]> statistics = toolExecutionLogService.getToolUsageStatisticsByUser(userId, tenantId);
        return ResponseEntity.ok(statistics);
    }
    
    /**
     * Get tool usage statistics by tenant
     */
    @GetMapping("/tenant/usage-statistics")
    public ResponseEntity<List<Object[]>> getToolUsageStatisticsByTenant(@RequestHeader("X-Tenant-ID") String tenantId) {
        List<Object[]> statistics = toolExecutionLogService.getToolUsageStatisticsByTenant(tenantId);
        return ResponseEntity.ok(statistics);
    }
    
    /**
     * Get daily usage statistics by user
     */
    @GetMapping("/user/{userId}/daily-statistics")
    public ResponseEntity<List<Object[]>> getDailyUsageStatisticsByUser(@PathVariable UUID userId,
                                                                       @RequestHeader("X-Tenant-ID") String tenantId,
                                                                       @RequestParam LocalDateTime startDate) {
        List<Object[]> statistics = toolExecutionLogService.getDailyUsageStatisticsByUser(userId, tenantId, startDate);
        return ResponseEntity.ok(statistics);
    }
    
    /**
     * Get daily usage statistics by tenant
     */
    @GetMapping("/tenant/daily-statistics")
    public ResponseEntity<List<Object[]>> getDailyUsageStatisticsByTenant(@RequestHeader("X-Tenant-ID") String tenantId,
                                                                         @RequestParam LocalDateTime startDate) {
        List<Object[]> statistics = toolExecutionLogService.getDailyUsageStatisticsByTenant(tenantId, startDate);
        return ResponseEntity.ok(statistics);
    }
    
    /**
     * Count logs by user
     */
    @GetMapping("/user/{userId}/count")
    public ResponseEntity<Long> countLogsByUser(@PathVariable UUID userId,
                                               @RequestHeader("X-Tenant-ID") String tenantId) {
        long count = toolExecutionLogService.countLogsByUser(userId, tenantId);
        return ResponseEntity.ok(count);
    }
    
    /**
     * Count logs by tenant
     */
    @GetMapping("/tenant/count")
    public ResponseEntity<Long> countLogsByTenant(@RequestHeader("X-Tenant-ID") String tenantId) {
        long count = toolExecutionLogService.countLogsByTenant(tenantId);
        return ResponseEntity.ok(count);
    }
    
    /**
     * Count successful logs by user
     */
    @GetMapping("/user/{userId}/successful/count")
    public ResponseEntity<Long> countSuccessfulLogsByUser(@PathVariable UUID userId,
                                                         @RequestHeader("X-Tenant-ID") String tenantId) {
        long count = toolExecutionLogService.countSuccessfulLogsByUser(userId, tenantId);
        return ResponseEntity.ok(count);
    }
    
    /**
     * Count logs by tool
     */
    @GetMapping("/tool/{toolId}/count")
    public ResponseEntity<Long> countLogsByTool(@PathVariable String toolId,
                                               @RequestHeader("X-Tenant-ID") String tenantId) {
        long count = toolExecutionLogService.countLogsByTool(toolId, tenantId);
        return ResponseEntity.ok(count);
    }
    
    /**
     * Delete logs by user
     */
    @DeleteMapping("/user/{userId}")
    public ResponseEntity<Void> deleteLogsByUser(@PathVariable UUID userId,
                                                 @RequestHeader("X-Tenant-ID") String tenantId) {
        toolExecutionLogService.deleteLogsByUser(userId, tenantId);
        return ResponseEntity.noContent().build();
    }
    
    /**
     * Delete logs by tenant
     */
    @DeleteMapping("/tenant")
    public ResponseEntity<Void> deleteLogsByTenant(@RequestHeader("X-Tenant-ID") String tenantId) {
        toolExecutionLogService.deleteLogsByTenant(tenantId);
        return ResponseEntity.noContent().build();
    }
    
    /**
     * Delete logs older than date
     */
    @DeleteMapping("/older-than")
    public ResponseEntity<Void> deleteLogsOlderThan(@RequestParam LocalDateTime cutoffDate) {
        toolExecutionLogService.deleteLogsOlderThan(cutoffDate);
        return ResponseEntity.noContent().build();
    }
    
    /**
     * Get slow execution logs
     */
    @GetMapping("/slow")
    public ResponseEntity<List<ToolExecutionLogDTO>> getSlowExecutionLogs(@RequestHeader("X-Tenant-ID") String tenantId,
                                                                         @RequestParam long threshold) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getSlowExecutionLogs(tenantId, threshold);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get large file logs
     */
    @GetMapping("/large-files")
    public ResponseEntity<List<ToolExecutionLogDTO>> getLargeFileLogs(@RequestHeader("X-Tenant-ID") String tenantId,
                                                                     @RequestParam long threshold) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getLargeFileLogs(tenantId, threshold);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get error logs
     */
    @GetMapping("/errors")
    public ResponseEntity<List<ToolExecutionLogDTO>> getErrorLogs(@RequestHeader("X-Tenant-ID") String tenantId) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getErrorLogs(tenantId);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by IP address
     */
    @GetMapping("/ip/{ipAddress}")
    public ResponseEntity<List<ToolExecutionLogDTO>> getLogsByIpAddress(@PathVariable String ipAddress) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByIpAddress(ipAddress);
        return ResponseEntity.ok(logs);
    }
    
    /**
     * Get logs by user agent
     */
    @GetMapping("/user-agent/{userAgent}")
    public ResponseEntity<List<ToolExecutionLogDTO>> getLogsByUserAgent(@PathVariable String userAgent) {
        List<ToolExecutionLogDTO> logs = toolExecutionLogService.getLogsByUserAgent(userAgent);
        return ResponseEntity.ok(logs);
    }
}