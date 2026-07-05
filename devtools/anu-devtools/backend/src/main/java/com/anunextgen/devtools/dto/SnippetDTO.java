package com.anunextgen.devtools.dto;

import com.anunextgen.devtools.entity.Snippet;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Snippet Data Transfer Object
 * 
 * Represents snippet data for API responses and requests.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class SnippetDTO {
    
    private UUID id;
    
    private UUID userId;
    
    @NotBlank
    private String toolId;
    
    @NotBlank
    @Size(max = 200)
    private String name;
    
    @Size(max = 500)
    private String description;
    
    private String content;
    
    private String contentType;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime lastUsed;
    
    private int usageCount;
    
    private boolean isPublic;
    
    private String tags;
    
    private String metadata;
    
    // Constructors
    public SnippetDTO() {}
    
    public SnippetDTO(Snippet snippet) {
        this.id = snippet.getId();
        this.userId = snippet.getUser() != null ? snippet.getUser().getId() : null;
        this.toolId = snippet.getToolId();
        this.name = snippet.getName();
        this.description = snippet.getDescription();
        this.content = snippet.getContent();
        this.contentType = snippet.getContentType();
        this.createdAt = snippet.getCreatedAt();
        this.updatedAt = snippet.getUpdatedAt();
        this.lastUsed = snippet.getLastUsed();
        this.usageCount = snippet.getUsageCount();
        this.isPublic = snippet.isPublic();
        this.tags = snippet.getTags();
        this.metadata = snippet.getMetadata();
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
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
    
    public String getContent() {
        return content;
    }
    
    public void setContent(String content) {
        this.content = content;
    }
    
    public String getContentType() {
        return contentType;
    }
    
    public void setContentType(String contentType) {
        this.contentType = contentType;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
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
    
    public boolean isPublic() {
        return isPublic;
    }
    
    public void setPublic(boolean isPublic) {
        this.isPublic = isPublic;
    }
    
    public String getTags() {
        return tags;
    }
    
    public void setTags(String tags) {
        this.tags = tags;
    }
    
    public String getMetadata() {
        return metadata;
    }
    
    public void setMetadata(String metadata) {
        this.metadata = metadata;
    }
    
    // Utility methods
    public int getContentSize() {
        return content != null ? content.length() : 0;
    }
    
    public boolean isRecentlyUsed() {
        if (lastUsed == null) return false;
        return lastUsed.isAfter(LocalDateTime.now().minusDays(30));
    }
    
    public String[] getTagArray() {
        if (tags == null || tags.trim().isEmpty()) {
            return new String[0];
        }
        return tags.split("\\s*,\\s*");
    }
    
    @Override
    public String toString() {
        return "SnippetDTO{" +
                "id=" + id +
                ", userId=" + userId +
                ", toolId='" + toolId + '\'' +
                ", name='" + name + '\'' +
                ", contentType='" + contentType + '\'' +
                ", usageCount=" + usageCount +
                ", isPublic=" + isPublic +
                ", lastUsed=" + lastUsed +
                '}';
    }
}