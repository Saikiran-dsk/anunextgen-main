package com.anunextgen.devtools.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * ToolExecutionLog Entity
 * 
 * Represents a log entry for tool execution in the ANU DevTools system.
 * Tracks all tool usage for analytics, monitoring, and debugging purposes.
 */
@Entity
@Table(name = "tool_execution_logs", indexes = {
    @Index(name = "idx_log_user", columnList = "user_id"),
    @Index(name = "idx_log_tool", columnList = "tool_id"),
    @Index(name = "idx_log_tenant", columnList = "tenant_id"),
    @Index(name = "idx_log_created", columnList = "created_at")
})
public class ToolExecutionLog {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @NotBlank
    @Column(name = "tenant_id", nullable = false)
    private String tenantId;
    
    @NotBlank
    @Column(name = "tool_id", nullable = false)
    private String toolId;
    
    @Column(name = "tool_version")
    private String toolVersion;
    
    @Column(name = "session_id")
    private String sessionId;
    
    @Column(name = "input_size")
    private long inputSize;
    
    @Column(name = "output_size")
    private long outputSize;
    
    @Column(name = "processing_time")
    private long processingTime; // in milliseconds
    
    @Column(name = "execution_time", nullable = false)
    private LocalDateTime executionTime;
    
    @Column(name = "success", nullable = false)
    private boolean success;
    
    @Column(name = "error_message")
    @Lob
    private String errorMessage;
    
    @Column(name = "input_type")
    private String inputType; // text, file, url
    
    @Column(name = "output_type")
    private String outputType; // text, file, image, json, xml
    
    @Column(name = "file_name")
    private String fileName;
    
    @Column(name = "file_size")
    private Long fileSize;
    
    @Column(name = "file_type")
    private String fileType;
    
    @Column(name = "options")
    @Lob
    private String options; // JSON string of tool options used
    
    @Column(name = "metadata")
    @Lob
    private String metadata; // JSON string for additional execution metadata
    
    @Column(name = "client_info")
    @Lob
    private String clientInfo; // JSON string with browser, OS, etc.
    
    @Column(name = "ip_address")
    private String ipAddress;
    
    @Column(name = "user_agent")
    private String userAgent;
    
    // Constructors
    public ToolExecutionLog() {
        this.executionTime = LocalDateTime.now();
    }
    
    public ToolExecutionLog(User user, String tenantId, String toolId) {
        this();
        this.user = user;
        this.tenantId = tenantId;
        this.toolId = toolId;
    }
    
    // Getters and Setters
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
    }
    
    public User getUser() {
        return user;
    }
    
    public void setUser(User user) {
        this.user = user;
    }
    
    public String getTenantId() {
        return tenantId;
    }
    
    public void setTenantId(String tenantId) {
        this.tenantId = tenantId;
    }
    
    public String getToolId() {
        return toolId;
    }
    
    public void setToolId(String toolId) {
        this.toolId = toolId;
    }
    
    public String getToolVersion() {
        return toolVersion;
    }
    
    public void setToolVersion(String toolVersion) {
        this.toolVersion = toolVersion;
    }
    
    public String getSessionId() {
        return sessionId;
    }
    
    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }
    
    public long getInputSize() {
        return inputSize;
    }
    
    public void setInputSize(long inputSize) {
        this.inputSize = inputSize;
    }
    
    public long getOutputSize() {
        return outputSize;
    }
    
    public void setOutputSize(long outputSize) {
        this.outputSize = outputSize;
    }
    
    public long getProcessingTime() {
        return processingTime;
    }
    
    public void setProcessingTime(long processingTime) {
        this.processingTime = processingTime;
    }
    
    public LocalDateTime getExecutionTime() {
        return executionTime;
    }
    
    public void setExecutionTime(LocalDateTime executionTime) {
        this.executionTime = executionTime;
    }
    
    public boolean isSuccess() {
        return success;
    }
    
    public void setSuccess(boolean success) {
        this.success = success;
    }
    
    public String getErrorMessage() {
        return errorMessage;
    }
    
    public void setErrorMessage(String errorMessage) {
        this.errorMessage = errorMessage;
    }
    
    public String getInputType() {
        return inputType;
    }
    
    public void setInputType(String inputType) {
        this.inputType = inputType;
    }
    
    public String getOutputType() {
        return outputType;
    }
    
    public void setOutputType(String outputType) {
        this.outputType = outputType;
    }
    
    public String getFileName() {
        return fileName;
    }
    
    public void setFileName(String fileName) {
        this.fileName = fileName;
    }
    
    public Long getFileSize() {
        return fileSize;
    }
    
    public void setFileSize(Long fileSize) {
        this.fileSize = fileSize;
    }
    
    public String getFileType() {
        return fileType;
    }
    
    public void setFileType(String fileType) {
        this.fileType = fileType;
    }
    
    public String getOptions() {
        return options;
    }
    
    public void setOptions(String options) {
        this.options = options;
    }
    
    public String getMetadata() {
        return metadata;
    }
    
    public void setMetadata(String metadata) {
        this.metadata = metadata;
    }
    
    public String getClientInfo() {
        return clientInfo;
    }
    
    public void setClientInfo(String clientInfo) {
        this.clientInfo = clientInfo;
    }
    
    public String getIpAddress() {
        return ipAddress;
    }
    
    public void setIpAddress(String ipAddress) {
        this.ipAddress = ipAddress;
    }
    
    public String getUserAgent() {
        return userAgent;
    }
    
    public void setUserAgent(String userAgent) {
        this.userAgent = userAgent;
    }
    
    // Utility methods
    public double getProcessingTimeSeconds() {
        return processingTime / 1000.0;
    }
    
    public boolean isLargeFile() {
        return fileSize != null && fileSize > 10000000; // > 10MB
    }
    
    public boolean isSlowExecution() {
        return processingTime > 5000; // > 5 seconds
    }
    
    public String getExecutionDuration() {
        if (processingTime < 1000) {
            return processingTime + "ms";
        } else if (processingTime < 60000) {
            return String.format("%.1f seconds", processingTime / 1000.0);
        } else {
            return String.format("%.1f minutes", processingTime / 60000.0);
        }
    }
    
    @Override
    public String toString() {
        return "ToolExecutionLog{" +
                "id=" + id +
                ", userId=" + (user != null ? user.getId() : "null") +
                ", tenantId='" + tenantId + '\'' +
                ", toolId='" + toolId + '\'' +
                ", success=" + success +
                ", processingTime=" + processingTime +
                ", executionTime=" + executionTime +
                '}';
    }
}