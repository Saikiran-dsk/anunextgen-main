package com.anunextgen.devtools.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Tenant Usage Data Transfer Object
 * 
 * Represents tenant usage statistics for monitoring and billing.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class TenantUsageDTO {
    
    private UUID tenantId;
    
    private String tenantName;
    
    private int userCount;
    
    private long storageUsed;
    
    private long storageQuota;
    
    private double storageUsagePercentage;
    
    private long totalExecutions;
    
    private long totalProcessingTime;
    
    private double averageProcessingTime;
    
    private long totalInputSize;
    
    private long totalOutputSize;
    
    private long totalStorageUsedByFiles;
    
    private int activeUsers;
    
    private int newUsersThisMonth;
    
    private int newExecutionsThisMonth;
    
    private String mostPopularTool;
    
    private long successCount;
    
    private long failureCount;
    
    private double successRate;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime lastActivity;
    
    // Constructors
    public TenantUsageDTO() {}
    
    public TenantUsageDTO(UUID tenantId, String tenantName, int userCount, long storageUsed, 
                         long storageQuota, long totalExecutions, long totalProcessingTime,
                         long totalInputSize, long totalOutputSize, long totalStorageUsedByFiles,
                         int activeUsers, int newUsersThisMonth, int newExecutionsThisMonth,
                         String mostPopularTool, long successCount, long failureCount,
                         LocalDateTime lastActivity) {
        this.tenantId = tenantId;
        this.tenantName = tenantName;
        this.userCount = userCount;
        this.storageUsed = storageUsed;
        this.storageQuota = storageQuota;
        this.totalExecutions = totalExecutions;
        this.totalProcessingTime = totalProcessingTime;
        this.totalInputSize = totalInputSize;
        this.totalOutputSize = totalOutputSize;
        this.totalStorageUsedByFiles = totalStorageUsedByFiles;
        this.activeUsers = activeUsers;
        this.newUsersThisMonth = newUsersThisMonth;
        this.newExecutionsThisMonth = newExecutionsThisMonth;
        this.mostPopularTool = mostPopularTool;
        this.successCount = successCount;
        this.failureCount = failureCount;
        this.lastActivity = lastActivity;
        
        // Calculate derived metrics
        this.storageUsagePercentage = storageQuota > 0 ? (double) storageUsed / storageQuota * 100.0 : 0.0;
        this.averageProcessingTime = totalExecutions > 0 ? (double) totalProcessingTime / totalExecutions : 0.0;
        this.successRate = totalExecutions > 0 ? (double) successCount / totalExecutions * 100.0 : 0.0;
    }
    
    // Getters and Setters
    public UUID getTenantId() {
        return tenantId;
    }
    
    public void setTenantId(UUID tenantId) {
        this.tenantId = tenantId;
    }
    
    public String getTenantName() {
        return tenantName;
    }
    
    public void setTenantName(String tenantName) {
        this.tenantName = tenantName;
    }
    
    public int getUserCount() {
        return userCount;
    }
    
    public void setUserCount(int userCount) {
        this.userCount = userCount;
    }
    
    public long getStorageUsed() {
        return storageUsed;
    }
    
    public void setStorageUsed(long storageUsed) {
        this.storageUsed = storageUsed;
    }
    
    public long getStorageQuota() {
        return storageQuota;
    }
    
    public void setStorageQuota(long storageQuota) {
        this.storageQuota = storageQuota;
    }
    
    public double getStorageUsagePercentage() {
        return storageUsagePercentage;
    }
    
    public void setStorageUsagePercentage(double storageUsagePercentage) {
        this.storageUsagePercentage = storageUsagePercentage;
    }
    
    public long getTotalExecutions() {
        return totalExecutions;
    }
    
    public void setTotalExecutions(long totalExecutions) {
        this.totalExecutions = totalExecutions;
    }
    
    public long getTotalProcessingTime() {
        return totalProcessingTime;
    }
    
    public void setTotalProcessingTime(long totalProcessingTime) {
        this.totalProcessingTime = totalProcessingTime;
    }
    
    public double getAverageProcessingTime() {
        return averageProcessingTime;
    }
    
    public void setAverageProcessingTime(double averageProcessingTime) {
        this.averageProcessingTime = averageProcessingTime;
    }
    
    public long getTotalInputSize() {
        return totalInputSize;
    }
    
    public void setTotalInputSize(long totalInputSize) {
        this.totalInputSize = totalInputSize;
    }
    
    public long getTotalOutputSize() {
        return totalOutputSize;
    }
    
    public void setTotalOutputSize(long totalOutputSize) {
        this.totalOutputSize = totalOutputSize;
    }
    
    public long getTotalStorageUsedByFiles() {
        return totalStorageUsedByFiles;
    }
    
    public void setTotalStorageUsedByFiles(long totalStorageUsedByFiles) {
        this.totalStorageUsedByFiles = totalStorageUsedByFiles;
    }
    
    public int getActiveUsers() {
        return activeUsers;
    }
    
    public void setActiveUsers(int activeUsers) {
        this.activeUsers = activeUsers;
    }
    
    public int getNewUsersThisMonth() {
        return newUsersThisMonth;
    }
    
    public void setNewUsersThisMonth(int newUsersThisMonth) {
        this.newUsersThisMonth = newUsersThisMonth;
    }
    
    public int getNewExecutionsThisMonth() {
        return newExecutionsThisMonth;
    }
    
    public void setNewExecutionsThisMonth(int newExecutionsThisMonth) {
        this.newExecutionsThisMonth = newExecutionsThisMonth;
    }
    
    public String getMostPopularTool() {
        return mostPopularTool;
    }
    
    public void setMostPopularTool(String mostPopularTool) {
        this.mostPopularTool = mostPopularTool;
    }
    
    public long getSuccessCount() {
        return successCount;
    }
    
    public void setSuccessCount(long successCount) {
        this.successCount = successCount;
    }
    
    public long getFailureCount() {
        return failureCount;
    }
    
    public void setFailureCount(long failureCount) {
        this.failureCount = failureCount;
    }
    
    public double getSuccessRate() {
        return successRate;
    }
    
    public void setSuccessRate(double successRate) {
        this.successRate = successRate;
    }
    
    public LocalDateTime getLastActivity() {
        return lastActivity;
    }
    
    public void setLastActivity(LocalDateTime lastActivity) {
        this.lastActivity = lastActivity;
    }
    
    // Utility methods
    public boolean isStorageQuotaExceeded() {
        return storageUsed > storageQuota;
    }
    
    public String getStorageUsageFormatted() {
        return String.format("%.1f%%", storageUsagePercentage);
    }
    
    public String getAverageProcessingTimeFormatted() {
        if (averageProcessingTime < 1000) {
            return String.format("%.0f ms", averageProcessingTime);
        } else if (averageProcessingTime < 60000) {
            return String.format("%.1f seconds", averageProcessingTime / 1000.0);
        } else {
            return String.format("%.1f minutes", averageProcessingTime / 60000.0);
        }
    }
    
    public String getSuccessRateFormatted() {
        return String.format("%.1f%%", successRate);
    }
    
    public String getStorageUsedFormatted() {
        if (storageUsed < 1024) {
            return storageUsed + " bytes";
        } else if (storageUsed < 1024 * 1024) {
            return String.format("%.1f KB", storageUsed / 1024.0);
        } else if (storageUsed < 1024 * 1024 * 1024) {
            return String.format("%.1f MB", storageUsed / (1024.0 * 1024.0));
        } else {
            return String.format("%.1f GB", storageUsed / (1024.0 * 1024.0 * 1024.0));
        }
    }
    
    public String getStorageQuotaFormatted() {
        if (storageQuota < 1024) {
            return storageQuota + " bytes";
        } else if (storageQuota < 1024 * 1024) {
            return String.format("%.1f KB", storageQuota / 1024.0);
        } else if (storageQuota < 1024 * 1024 * 1024) {
            return String.format("%.1f MB", storageQuota / (1024.0 * 1024.0));
        } else {
            return String.format("%.1f GB", storageQuota / (1024.0 * 1024.0 * 1024.0));
        }
    }
    
    @Override
    public String toString() {
        return "TenantUsageDTO{" +
                "tenantId=" + tenantId +
                ", tenantName='" + tenantName + '\'' +
                ", userCount=" + userCount +
                ", storageUsed=" + storageUsed +
                ", totalExecutions=" + totalExecutions +
                ", successRate=" + successRate +
                '}';
    }
}