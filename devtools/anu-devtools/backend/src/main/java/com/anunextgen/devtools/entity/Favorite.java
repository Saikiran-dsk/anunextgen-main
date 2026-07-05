package com.anunextgen.devtools.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Favorite Entity
 * 
 * Represents a user's favorite tool in the ANU DevTools system.
 * Users can pin their frequently used tools for quick access.
 */
@Entity
@Table(name = "favorites", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "tool_id"})
}, indexes = {
    @Index(name = "idx_favorite_user", columnList = "user_id"),
    @Index(name = "idx_favorite_tool", columnList = "tool_id")
})
public class Favorite {
    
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
    
    @Column(name = "name")
    private String name;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "last_used")
    private LocalDateTime lastUsed;
    
    @Column(name = "usage_count")
    private int usageCount = 0;
    
    @Column(name = "metadata")
    @Lob
    private String metadata; // JSON string for additional favorite configuration
    
    // Constructors
    public Favorite() {
        this.createdAt = LocalDateTime.now();
    }
    
    public Favorite(User user, String toolId) {
        this();
        this.user = user;
        this.toolId = toolId;
    }
    
    public Favorite(User user, String toolId, String name) {
        this(user, toolId);
        this.name = name;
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
        return "Favorite{" +
                "id=" + id +
                ", userId=" + (user != null ? user.getId() : "null") +
                ", toolId='" + toolId + '\'' +
                ", name='" + name + '\'' +
                ", usageCount=" + usageCount +
                ", lastUsed=" + lastUsed +
                '}';
    }
}