package com.anunextgen.devtools.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * UserPreferences Entity
 * 
 * Represents a user's preferences and settings in the ANU DevTools system.
 * Stores user-specific configuration for tools, UI, and behavior.
 */
@Entity
@Table(name = "user_preferences")
public class UserPreferences {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;
    
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;
    
    @Column(name = "theme")
    @Size(max = 50)
    private String theme = "light"; // light, dark, system
    
    @Column(name = "language")
    @Size(max = 10)
    private String language = "en"; // en, es, fr, etc.
    
    @Column(name = "font_size")
    private int fontSize = 14;
    
    @Column(name = "font_family")
    @Size(max = 100)
    private String fontFamily = "system-ui";
    
    @Column(name = "auto_save")
    private boolean autoSave = true;
    
    @Column(name = "auto_format")
    private boolean autoFormat = true;
    
    @Column(name = "show_line_numbers")
    private boolean showLineNumbers = true;
    
    @Column(name = "word_wrap")
    private boolean wordWrap = true;
    
    @Column(name = "tab_size")
    private int tabSize = 4;
    
    @Column(name = "insert_spaces")
    private boolean insertSpaces = true;
    
    @Column(name = "recent_tools")
    @Lob
    private String recentTools; // JSON array of tool IDs
    
    @Column(name = "default_tool_options")
    @Lob
    private String defaultToolOptions; // JSON object of tool defaults
    
    @Column(name = "notifications_enabled")
    private boolean notificationsEnabled = true;
    
    @Column(name = "email_notifications")
    private boolean emailNotifications = false;
    
    @Column(name = "keyboard_shortcuts")
    @Lob
    private String keyboardShortcuts; // JSON object of custom shortcuts
    
    @Column(name = "analytics_enabled")
    private boolean analyticsEnabled = true;
    
    @Column(name = "privacy_mode")
    private boolean privacyMode = false;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @Column(name = "metadata")
    @Lob
    private String metadata; // JSON string for additional preferences
    
    // Constructors
    public UserPreferences() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
    
    public UserPreferences(User user) {
        this();
        this.user = user;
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
    
    public String getTheme() {
        return theme;
    }
    
    public void setTheme(String theme) {
        this.theme = theme;
    }
    
    public String getLanguage() {
        return language;
    }
    
    public void setLanguage(String language) {
        this.language = language;
    }
    
    public int getFontSize() {
        return fontSize;
    }
    
    public void setFontSize(int fontSize) {
        this.fontSize = fontSize;
    }
    
    public String getFontFamily() {
        return fontFamily;
    }
    
    public void setFontFamily(String fontFamily) {
        this.fontFamily = fontFamily;
    }
    
    public boolean isAutoSave() {
        return autoSave;
    }
    
    public void setAutoSave(boolean autoSave) {
        this.autoSave = autoSave;
    }
    
    public boolean isAutoFormat() {
        return autoFormat;
    }
    
    public void setAutoFormat(boolean autoFormat) {
        this.autoFormat = autoFormat;
    }
    
    public boolean isShowLineNumbers() {
        return showLineNumbers;
    }
    
    public void setShowLineNumbers(boolean showLineNumbers) {
        this.showLineNumbers = showLineNumbers;
    }
    
    public boolean isWordWrap() {
        return wordWrap;
    }
    
    public void setWordWrap(boolean wordWrap) {
        this.wordWrap = wordWrap;
    }
    
    public int getTabSize() {
        return tabSize;
    }
    
    public void setTabSize(int tabSize) {
        this.tabSize = tabSize;
    }
    
    public boolean isInsertSpaces() {
        return insertSpaces;
    }
    
    public void setInsertSpaces(boolean insertSpaces) {
        this.insertSpaces = insertSpaces;
    }
    
    public String getRecentTools() {
        return recentTools;
    }
    
    public void setRecentTools(String recentTools) {
        this.recentTools = recentTools;
    }
    
    public String getDefaultToolOptions() {
        return defaultToolOptions;
    }
    
    public void setDefaultToolOptions(String defaultToolOptions) {
        this.defaultToolOptions = defaultToolOptions;
    }
    
    public boolean isNotificationsEnabled() {
        return notificationsEnabled;
    }
    
    public void setNotificationsEnabled(boolean notificationsEnabled) {
        this.notificationsEnabled = notificationsEnabled;
    }
    
    public boolean isEmailNotifications() {
        return emailNotifications;
    }
    
    public void setEmailNotifications(boolean emailNotifications) {
        this.emailNotifications = emailNotifications;
    }
    
    public String getKeyboardShortcuts() {
        return keyboardShortcuts;
    }
    
    public void setKeyboardShortcuts(String keyboardShortcuts) {
        this.keyboardShortcuts = keyboardShortcuts;
    }
    
    public boolean isAnalyticsEnabled() {
        return analyticsEnabled;
    }
    
    public void setAnalyticsEnabled(boolean analyticsEnabled) {
        this.analyticsEnabled = analyticsEnabled;
    }
    
    public boolean isPrivacyMode() {
        return privacyMode;
    }
    
    public void setPrivacyMode(boolean privacyMode) {
        this.privacyMode = privacyMode;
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
    
    public String getMetadata() {
        return metadata;
    }
    
    public void setMetadata(String metadata) {
        this.metadata = metadata;
    }
    
    // Utility methods
    public void addRecentTool(String toolId) {
        if (toolId == null || toolId.trim().isEmpty()) return;
        
        // Simple implementation - in production, you'd want to use a proper JSON library
        if (recentTools == null || recentTools.trim().isEmpty()) {
            recentTools = "[\"" + toolId + "\"]";
        } else {
            // Remove from array if exists and add to beginning
            recentTools = recentTools.replace("\"" + toolId + "\",", "");
            recentTools = recentTools.replace(",\"" + toolId + "\"", "");
            recentTools = recentTools.replace("\"" + toolId + "\"", "");
            
            // Clean up extra commas and brackets
            recentTools = recentTools.replace("[,", "[");
            recentTools = recentTools.replace(",]", "]");
            
            // Add to beginning
            if (recentTools.equals("[]")) {
                recentTools = "[\"" + toolId + "\"]";
            } else {
                recentTools = recentTools.replace("[", "[\"" + toolId + "\",");
            }
        }
    }
    
    public String[] getRecentToolArray() {
        if (recentTools == null || recentTools.trim().isEmpty()) {
            return new String[0];
        }
        
        // Simple implementation - in production, use a JSON library
        String clean = recentTools.replace("[", "").replace("]", "").replace("\"", "");
        if (clean.trim().isEmpty()) {
            return new String[0];
        }
        
        return clean.split(",");
    }
    
    public boolean isDarkTheme() {
        return "dark".equals(theme) || ("system".equals(theme) && isSystemDarkMode());
    }
    
    private boolean isSystemDarkMode() {
        // This would typically be determined by client-side detection
        // For now, return false as default
        return false;
    }
    
    @Override
    public String toString() {
        return "UserPreferences{" +
                "id=" + id +
                ", userId=" + (user != null ? user.getId() : "null") +
                ", theme='" + theme + '\'' +
                ", language='" + language + '\'' +
                ", fontSize=" + fontSize +
                ", autoSave=" + autoSave +
                ", autoFormat=" + autoFormat +
                '}';
    }
}