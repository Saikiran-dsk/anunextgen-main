package com.anunextgen.devtools.dto;

import com.anunextgen.devtools.entity.ToolExecutionLog;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * ToolExecutionLog Data Transfer Object
 * 
 * Represents tool execution log data for API responses and requests.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class ToolExecutionLogDTO {
    
    private UUID id;
    
    private UUID userId;
    
    @NotBlank
    private String tenantId;
    
    @NotBlank
    private String toolId;
    
    private String toolVersion;
    
    private String sessionId;
    
    private long inputSize;
    
    private long outputSize;
    
    private long processingTime;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime executionTime;
    
    private boolean success;
    
    private String errorMessage;
    
    private String inputType;
    
    private String outputType;
    
    private String fileName;
    
    private Long fileSize;
    
    private String fileType;
    
    private String options;
    
    private String metadata;
    
    private String clientInfo;
    
    private String ipAddress;
    
    private String userAgent;
    
    // Constructors
    public ToolExecutionLogDTO() {}
    
    public ToolExecutionLogDTO(ToolExecutionLog log) {
        this.id = log.getId();
        this.userId = log.getUser() != null ? log.getUser().getId() : null;
        this.tenantId = log.getTenantId();
        this.toolId = log.getToolId();
        this.toolVersion = log.getToolVersion();
        this.sessionId = log.getSessionId();
        this.inputSize = log.getInputSize();
        this.outputSize = log.getOutputSize();
        this.processingTime = log.getProcessingTime();
        this.executionTime = log.getExecutionTime();
        this.success = log.isSuccess();
        this.errorMessage = log.getErrorMessage();
        this.inputType = log.getInputType();
        this.outputType = log.getOutputType();
        this.fileName = log.getFileName();
        this.fileSize = log.getFileSize();
        this.fileType = log.getFileType();
        this.options = log.getOptions();
        this.metadata = log.getMetadata();
        this.clientInfo = log.getClientInfo();
        this.ipAddress = log.getIpAddress();
        this.userAgent = log.getUserAgent();
    }
    
    // Getters and Setters
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
    }
    
    public UUID getUserId() {
        return userId;
    }
    
    public void setUserId(UUID userId) {
        this.userId = userId;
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
    
    public double getProcessingTimeSeconds() {
        return processingTime / 1000.0;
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
        return "ToolExecutionLogDTO{" +
                "id=" + id +
                ", userId=" + userId +
                ", tenantId='" + tenantId + '\'' +
                ", toolId='" + toolId + '\'' +
                ", success=" + success +
                ", processingTime=" + processingTime +
                ", executionTime=" + executionTime +
                '}';
    }
}