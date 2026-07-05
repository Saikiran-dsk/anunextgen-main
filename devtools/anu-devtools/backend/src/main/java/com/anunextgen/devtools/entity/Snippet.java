package com.anunextgen.devtools.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Snippet Entity
 * 
 * Represents a user's saved code snippet or configuration in the ANU DevTools system.
 * Users can save tool configurations, code examples, or any text data for reuse.
 */
@Entity
@Table(name = "snippets", indexes = {
    @Index(name = "idx_snippet_user", columnList = "user_id"),
    @Index(name = "idx_snippet_tool", columnList = "tool_id"),
    @Index(name = "idx_snippet_created", columnList = "created_at")
})
public class Snippet {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @NotBlank
    @Column(name = "tool_id", nullable = false)
    private String toolId;
    
    @NotBlank
    @Size(max = 200)
    @Column(name = "name", nullable = false)
    private String name;
    
    @Column(name = "description")
    @Size(max = 500)
    private String description;
    
    @Lob
    @Column(name = "content", nullable = false)
    private String content;
    
    @Column(name = "content_type")
    @Size(max = 50)
    private String contentType; // text, json, xml, yaml, etc.
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @Column(name = "last_used")
    private LocalDateTime lastUsed;
    
    @Column(name = "usage_count")
    private int usageCount = 0;
    
    @Column(name = "is_public")
    private boolean isPublic = false;
    
    @Column(name = "tags")
    @Size(max = 500)
    private String tags; // Comma-separated tags
    
    @Column(name = "metadata")
    @Lob
    private String metadata; // JSON string for additional snippet configuration
    
    // Constructors
    public Snippet() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
    
    public Snippet(User user, String toolId, String name, String content) {
        this();
        this.user = user;
        this.toolId = toolId;
        this.name = name;
        this.content = content;
    }
    
    // Lifecycle callbacks
    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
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
    
    public void updateLastUsed() {
        this.lastUsed = LocalDateTime.now();
        this.usageCount++;
    }
    
    public int getUsageCount() {
        return usageCount;
    }
    
    public void setUsageCount(int usageCount) {
        this.usageCount = usageCount;
    }
    
    public void incrementUsageCount() {
        this.usageCount++;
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
    
    public void addTag(String tag) {
        if (tag == null || tag.trim().isEmpty()) return;
        
        String[] existingTags = getTagArray();
        StringBuilder newTags = new StringBuilder();
        
        for (String existingTag : existingTags) {
            if (!existingTag.equalsIgnoreCase(tag.trim())) {
                if (newTags.length() > 0) {
                    newTags.append(", ");
                }
                newTags.append(existingTag);
            }
        }
        
        if (newTags.length() > 0) {
            newTags.append(", ");
        }
        newTags.append(tag.trim());
        
        this.tags = newTags.toString();
    }
    
    public void removeTag(String tag) {
        if (tag == null || tag.trim().isEmpty()) return;
        
        String[] existingTags = getTagArray();
        StringBuilder newTags = new StringBuilder();
        
        for (String existingTag : existingTags) {
            if (!existingTag.equalsIgnoreCase(tag.trim())) {
                if (newTags.length() > 0) {
                    newTags.append(", ");
                }
                newTags.append(existingTag);
            }
        }
        
        this.tags = newTags.toString();
    }
    
    @Override
    public String toString() {
        return "Snippet{" +
                "id=" + id +
                ", userId=" + (user != null ? user.getId() : "null") +
                ", toolId='" + toolId + '\'' +
                ", name='" + name + '\'' +
                ", contentType='" + contentType + '\'' +
                ", usageCount=" + usageCount +
                ", isPublic=" + isPublic +
                ", lastUsed=" + lastUsed +
                '}';
    }
}