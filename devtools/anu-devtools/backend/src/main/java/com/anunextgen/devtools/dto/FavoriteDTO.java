package com.anunextgen.devtools.dto;

import com.anunextgen.devtools.entity.Favorite;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Favorite Data Transfer Object
 * 
 * Represents favorite tool data for API responses and requests.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class FavoriteDTO {
    
    private UUID id;
    
    private UUID userId;
    
    @NotBlank
    private String toolId;
    
    private String name;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime lastUsed;
    
    private int usageCount;
    
    private String metadata;
    
    // Constructors
    public FavoriteDTO() {}
    
    public FavoriteDTO(Favorite favorite) {
        this.id = favorite.getId();
        this.userId = favorite.getUser() != null ? favorite.getUser().getId() : null;
        this.toolId = favorite.getToolId();
        this.name = favorite.getName();
        this.createdAt = favorite.getCreatedAt();
        this.lastUsed = favorite.getLastUsed();
        this.usageCount = favorite.getUsageCount();
        this.metadata = favorite.getMetadata();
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
    
    public String getToolId() {
        return toolId;
    }
    
    public void setToolId(String toolId) {
        this.toolId = toolId;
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
    
    public LocalDateTime getLastUsed() {
        return lastUsed;
    }
    
    public void setLastUsed(LocalDateTime lastUsed) {
        this.lastUsed = lastUsed;
    }
    
    public int getUsageCount() {
        return usageCount;
    }
    
    public void setUsageCount(int usageCount) {
        this.usageCount = usageCount;
    }
    
    public String getMetadata() {
        return metadata;
    }
    
    public void setMetadata(String metadata) {
        this.metadata = metadata;
    }
    
    // Utility methods
    public String getDisplayName() {
        return name != null ? name : toolId;
    }
    
    public boolean isRecentlyUsed() {
        if (lastUsed == null) return false;
        return lastUsed.isAfter(LocalDateTime.now().minusDays(7));
    }
    
    @Override
    public String toString() {
        return "FavoriteDTO{" +
                "id=" + id +
                ", userId=" + userId +
                ", toolId='" + toolId + '\'' +
                ", name='" + name + '\'' +
                ", usageCount=" + usageCount +
                ", lastUsed=" + lastUsed +
                '}';
    }
}