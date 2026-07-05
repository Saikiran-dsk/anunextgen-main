package com.anunextgen.devtools.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * User Analytics Data Transfer Object
 * 
 * Represents user analytics data for reporting and monitoring.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class UserAnalyticsDTO {
    
    private UUID userId;
    
    private String email;
    
    private String name;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime lastLogin;
    
    private long favoriteCount;
    
    private long snippetCount;
    
    private long executionCount;
    
    private long totalProcessingTime;
    
    private double averageProcessingTime;
    
    private long totalInputSize;
    
    private long totalOutputSize;
    
    private long totalStorageUsed;
    
    private int activeDays;
    
    private String mostUsedTool;
    
    private long successCount;
    
    private long failureCount;
    
    private double successRate;
    
    // Constructors
    public UserAnalyticsDTO() {}
    
    public UserAnalyticsDTO(UUID userId, String email, String name, LocalDateTime createdAt, 
                           LocalDateTime lastLogin, long favoriteCount, long snippetCount, 
                           long executionCount, long totalProcessingTime, long totalInputSize,
                           long totalOutputSize, long totalStorageUsed, int activeDays,
                           String mostUsedTool, long successCount, long failureCount) {
        this.userId = userId;
        this.email = email;
        this.name = name;
        this.createdAt = createdAt;
        this.lastLogin = lastLogin;
        this.favoriteCount = favoriteCount;
        this.snippetCount = snippetCount;
        this.executionCount = executionCount;
        this.totalProcessingTime = totalProcessingTime;
        this.totalInputSize = totalInputSize;
        this.totalOutputSize = totalOutputSize;
        this.totalStorageUsed = totalStorageUsed;
        this.activeDays = activeDays;
        this.mostUsedTool = mostUsedTool;
        this.successCount = successCount;
        this.failureCount = failureCount;
        
        // Calculate derived metrics
        this.averageProcessingTime = executionCount > 0 ? (double) totalProcessingTime / executionCount : 0.0;
        this.successRate = executionCount > 0 ? (double) successCount / executionCount * 100.0 : 0.0;
    }
    
    // Getters and Setters
    public UUID getUserId() {
        return userId;
    }
    
    public void setUserId(UUID userId) {
        this.userId = userId;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getLastLogin() {
        return lastLogin;
    }
    
    public void setLastLogin(LocalDateTime lastLogin) {
        this.lastLogin = lastLogin;
    }
    
    public long getFavoriteCount() {
        return favoriteCount;
    }
    
    public void setFavoriteCount(long favoriteCount) {
        this.favoriteCount = favoriteCount;
    }
    
    public long getSnippetCount() {
        return snippetCount;
    }
    
    public void setSnippetCount(long snippetCount) {
        this.snippetCount = snippetCount;
    }
    
    public long getExecutionCount() {
        return executionCount;
    }
    
    public void setExecutionCount(long executionCount) {
        this.executionCount = executionCount;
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
    
    public long getTotalStorageUsed() {
        return totalStorageUsed;
    }
    
    public void setTotalStorageUsed(long totalStorageUsed) {
        this.totalStorageUsed = totalStorageUsed;
    }
    
    public int getActiveDays() {
        return activeDays;
    }
    
    public void setActiveDays(int activeDays) {
        this.activeDays = activeDays;
    }
    
    public String getMostUsedTool() {
        return mostUsedTool;
    }
    
    public void setMostUsedTool(String mostUsedTool) {
        this.mostUsedTool = mostUsedTool;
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
    
    // Utility methods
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
    
    public String getTotalStorageUsedFormatted() {
        if (totalStorageUsed < 1024) {
            return totalStorageUsed + " bytes";
        } else if (totalStorageUsed < 1024 * 1024) {
            return String.format("%.1f KB", totalStorageUsed / 1024.0);
        } else if (totalStorageUsed < 1024 * 1024 * 1024) {
            return String.format("%.1f MB", totalStorageUsed / (1024.0 * 1024.0));
        } else {
            return String.format("%.1f GB", totalStorageUsed / (1024.0 * 1024.0 * 1024.0));
        }
    }
    
    @Override
    public String toString() {
        return "UserAnalyticsDTO{" +
                "userId=" + userId +
                ", email='" + email + '\'' +
                ", name='" + name + '\'' +
                ", executionCount=" + executionCount +
                ", averageProcessingTime=" + averageProcessingTime +
                ", successRate=" + successRate +
                '}';
    }
}