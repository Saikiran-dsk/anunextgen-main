package com.anunextgen.devtools.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * Update User Preferences Request Data Transfer Object
 * 
 * Represents request data for updating user preferences.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class UpdateUserPreferencesRequest {
    
    @Size(max = 50)
    private String theme;
    
    @Size(max = 10)
    private String language;
    
    private Integer fontSize;
    
    @Size(max = 100)
    private String fontFamily;
    
    private Boolean autoSave;
    
    private Boolean autoFormat;
    
    private Boolean showLineNumbers;
    
    private Boolean wordWrap;
    
    private Integer tabSize;
    
    private Boolean insertSpaces;
    
    private List<String> recentTools;
    
    private String defaultToolOptions;
    
    private Boolean notificationsEnabled;
    
    private Boolean emailNotifications;
    
    private String keyboardShortcuts;
    
    private Boolean analyticsEnabled;
    
    private Boolean privacyMode;
    
    private String metadata;
    
    // Constructors
    public UpdateUserPreferencesRequest() {}
    
    // Getters and Setters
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
    
    public Integer getFontSize() {
        return fontSize;
    }
    
    public void setFontSize(Integer fontSize) {
        this.fontSize = fontSize;
    }
    
    public String getFontFamily() {
        return fontFamily;
    }
    
    public void setFontFamily(String fontFamily) {
        this.fontFamily = fontFamily;
    }
    
    public Boolean isAutoSave() {
        return autoSave;
    }
    
    public void setAutoSave(Boolean autoSave) {
        this.autoSave = autoSave;
    }
    
    public Boolean isAutoFormat() {
        return autoFormat;
    }
    
    public void setAutoFormat(Boolean autoFormat) {
        this.autoFormat = autoFormat;
    }
    
    public Boolean isShowLineNumbers() {
        return showLineNumbers;
    }
    
    public void setShowLineNumbers(Boolean showLineNumbers) {
        this.showLineNumbers = showLineNumbers;
    }
    
    public Boolean isWordWrap() {
        return wordWrap;
    }
    
    public void setWordWrap(Boolean wordWrap) {
        this.wordWrap = wordWrap;
    }
    
    public Integer getTabSize() {
        return tabSize;
    }
    
    public void setTabSize(Integer tabSize) {
        this.tabSize = tabSize;
    }
    
    public Boolean isInsertSpaces() {
        return insertSpaces;
    }
    
    public void setInsertSpaces(Boolean insertSpaces) {
        this.insertSpaces = insertSpaces;
    }
    
    public List<String> getRecentTools() {
        return recentTools;
    }
    
    public void setRecentTools(List<String> recentTools) {
        this.recentTools = recentTools;
    }
    
    public String getDefaultToolOptions() {
        return defaultToolOptions;
    }
    
    public void setDefaultToolOptions(String defaultToolOptions) {
        this.defaultToolOptions = defaultToolOptions;
    }
    
    public Boolean isNotificationsEnabled() {
        return notificationsEnabled;
    }
    
    public void setNotificationsEnabled(Boolean notificationsEnabled) {
        this.notificationsEnabled = notificationsEnabled;
    }
    
    public Boolean isEmailNotifications() {
        return emailNotifications;
    }
    
    public void setEmailNotifications(Boolean emailNotifications) {
        this.emailNotifications = emailNotifications;
    }
    
    public String getKeyboardShortcuts() {
        return keyboardShortcuts;
    }
    
    public void setKeyboardShortcuts(String keyboardShortcuts) {
        this.keyboardShortcuts = keyboardShortcuts;
    }
    
    public Boolean isAnalyticsEnabled() {
        return analyticsEnabled;
    }
    
    public void setAnalyticsEnabled(Boolean analyticsEnabled) {
        this.analyticsEnabled = analyticsEnabled;
    }
    
    public Boolean isPrivacyMode() {
        return privacyMode;
    }
    
    public void setPrivacyMode(Boolean privacyMode) {
        this.privacyMode = privacyMode;
    }
    
    public String getMetadata() {
        return metadata;
    }
    
    public void setMetadata(String metadata) {
        this.metadata = metadata;
    }
    
    @Override
    public String toString() {
        return "UpdateUserPreferencesRequest{" +
                "theme='" + theme + '\'' +
                ", language='" + language + '\'' +
                ", fontSize=" + fontSize +
                ", autoSave=" + autoSave +
                ", autoFormat=" + autoFormat +
                '}';
    }
}