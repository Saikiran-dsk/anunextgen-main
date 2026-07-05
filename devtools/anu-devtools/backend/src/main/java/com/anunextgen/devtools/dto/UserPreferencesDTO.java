package com.anunextgen.devtools.dto;

import com.anunextgen.devtools.entity.UserPreferences;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * UserPreferences Data Transfer Object
 * 
 * Represents user preferences data for API responses and requests.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class UserPreferencesDTO {
    
    private UUID id;
    
    private UUID userId;
    
    @Size(max = 50)
    private String theme;
    
    @Size(max = 10)
    private String language;
    
    private int fontSize;
    
    @Size(max = 100)
    private String fontFamily;
    
    private boolean autoSave;
    
    private boolean autoFormat;
    
    private boolean showLineNumbers;
    
    private boolean wordWrap;
    
    private int tabSize;
    
    private boolean insertSpaces;
    
    private String recentTools;
    
    private String defaultToolOptions;
    
    private boolean notificationsEnabled;
    
    private boolean emailNotifications;
    
    private String keyboardShortcuts;
    
    private boolean analyticsEnabled;
    
    private boolean privacyMode;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
    
    private String metadata;
    
    // Constructors
    public UserPreferencesDTO() {}
    
    public UserPreferencesDTO(UserPreferences preferences) {
        this.id = preferences.getId();
        this.userId = preferences.getUser() != null ? preferences.getUser().getId() : null;
        this.theme = preferences.getTheme();
        this.language = preferences.getLanguage();
        this.fontSize = preferences.getFontSize();
        this.fontFamily = preferences.getFontFamily();
        this.autoSave = preferences.isAutoSave();
        this.autoFormat = preferences.isAutoFormat();
        this.showLineNumbers = preferences.isShowLineNumbers();
        this.wordWrap = preferences.isWordWrap();
        this.tabSize = preferences.getTabSize();
        this.insertSpaces = preferences.isInsertSpaces();
        this.recentTools = preferences.getRecentTools();
        this.defaultToolOptions = preferences.getDefaultToolOptions();
        this.notificationsEnabled = preferences.isNotificationsEnabled();
        this.emailNotifications = preferences.isEmailNotifications();
        this.keyboardShortcuts = preferences.getKeyboardShortcuts();
        this.analyticsEnabled = preferences.isAnalyticsEnabled();
        this.privacyMode = preferences.isPrivacyMode();
        this.createdAt = preferences.getCreatedAt();
        this.updatedAt = preferences.getUpdatedAt();
        this.metadata = preferences.getMetadata();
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
        return "UserPreferencesDTO{" +
                "id=" + id +
                ", userId=" + userId +
                ", theme='" + theme + '\'' +
                ", language='" + language + '\'' +
                ", fontSize=" + fontSize +
                ", autoSave=" + autoSave +
                ", autoFormat=" + autoFormat +
                '}';
    }
}