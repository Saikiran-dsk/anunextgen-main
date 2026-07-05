package com.anunextgen.devtools.service;

import com.anunextgen.devtools.dto.UpdateUserPreferencesRequest;
import com.anunextgen.devtools.dto.UserPreferencesDTO;
import com.anunextgen.devtools.entity.UserPreferences;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * User Preferences Service Interface
 * 
 * Defines business operations for user preferences management.
 */
public interface UserPreferencesService {
    
    /**
     * Get user preferences
     */
    Optional<UserPreferencesDTO> getUserPreferences(UUID userId, String tenantId);
    
    /**
     * Create user preferences
     */
    UserPreferencesDTO createUserPreferences(UpdateUserPreferencesRequest request, UUID userId, String tenantId);
    
    /**
     * Update user preferences
     */
    Optional<UserPreferencesDTO> updateUserPreferences(UUID userId, UpdateUserPreferencesRequest request, String tenantId);
    
    /**
     * Delete user preferences
     */
    boolean deleteUserPreferences(UUID userId, String tenantId);
    
    /**
     * Update theme
     */
    Optional<UserPreferencesDTO> updateTheme(UUID userId, String theme, String tenantId);
    
    /**
     * Update language
     */
    Optional<UserPreferencesDTO> updateLanguage(UUID userId, String language, String tenantId);
    
    /**
     * Update font size
     */
    Optional<UserPreferencesDTO> updateFontSize(UUID userId, int fontSize, String tenantId);
    
    /**
     * Update font family
     */
    Optional<UserPreferencesDTO> updateFontFamily(UUID userId, String fontFamily, String tenantId);
    
    /**
     * Update auto save setting
     */
    Optional<UserPreferencesDTO> updateAutoSave(UUID userId, boolean autoSave, String tenantId);
    
    /**
     * Update auto format setting
     */
    Optional<UserPreferencesDTO> updateAutoFormat(UUID userId, boolean autoFormat, String tenantId);
    
    /**
     * Update show line numbers setting
     */
    Optional<UserPreferencesDTO> updateShowLineNumbers(UUID userId, boolean showLineNumbers, String tenantId);
    
    /**
     * Update word wrap setting
     */
    Optional<UserPreferencesDTO> updateWordWrap(UUID userId, boolean wordWrap, String tenantId);
    
    /**
     * Update tab size
     */
    Optional<UserPreferencesDTO> updateTabSize(UUID userId, int tabSize, String tenantId);
    
    /**
     * Update insert spaces setting
     */
    Optional<UserPreferencesDTO> updateInsertSpaces(UUID userId, boolean insertSpaces, String tenantId);
    
    /**
     * Add recent tool
     */
    Optional<UserPreferencesDTO> addRecentTool(UUID userId, String toolId, String tenantId);
    
    /**
     * Update default tool options
     */
    Optional<UserPreferencesDTO> updateDefaultToolOptions(UUID userId, String defaultToolOptions, String tenantId);
    
    /**
     * Update notifications enabled setting
     */
    Optional<UserPreferencesDTO> updateNotificationsEnabled(UUID userId, boolean notificationsEnabled, String tenantId);
    
    /**
     * Update email notifications setting
     */
    Optional<UserPreferencesDTO> updateEmailNotifications(UUID userId, boolean emailNotifications, String tenantId);
    
    /**
     * Update keyboard shortcuts
     */
    Optional<UserPreferencesDTO> updateKeyboardShortcuts(UUID userId, String keyboardShortcuts, String tenantId);
    
    /**
     * Update analytics enabled setting
     */
    Optional<UserPreferencesDTO> updateAnalyticsEnabled(UUID userId, boolean analyticsEnabled, String tenantId);
    
    /**
     * Update privacy mode setting
     */
    Optional<UserPreferencesDTO> updatePrivacyMode(UUID userId, boolean privacyMode, String tenantId);
    
    /**
     * Update metadata
     */
    Optional<UserPreferencesDTO> updateMetadata(UUID userId, String metadata, String tenantId);
    
    /**
     * Get preferences by theme
     */
    List<UserPreferencesDTO> getPreferencesByTheme(String theme);
    
    /**
     * Get preferences by language
     */
    List<UserPreferencesDTO> getPreferencesByLanguage(String language);
    
    /**
     * Get preferences by tenant
     */
    List<UserPreferencesDTO> getPreferencesByTenant(String tenantId);
    
    /**
     * Get preferences with analytics enabled
     */
    List<UserPreferencesDTO> getPreferencesWithAnalyticsEnabled();
    
    /**
     * Get preferences with notifications enabled
     */
    List<UserPreferencesDTO> getPreferencesWithNotificationsEnabled();
    
    /**
     * Get preferences with auto save enabled
     */
    List<UserPreferencesDTO> getPreferencesWithAutoSaveEnabled();
    
    /**
     * Get preferences with auto format enabled
     */
    List<UserPreferencesDTO> getPreferencesWithAutoFormatEnabled();
    
    /**
     * Count preferences by theme
     */
    List<Object[]> countPreferencesByTheme();
    
    /**
     * Count preferences by language
     */
    List<Object[]> countPreferencesByLanguage();
    
    /**
     * Check if preferences exist for user
     */
    boolean existsByUser(UUID userId, String tenantId);
    
    /**
     * Convert entity to DTO
     */
    UserPreferencesDTO convertToDTO(UserPreferences userPreferences);
    
    /**
     * Convert DTO to entity
     */
    UserPreferences convertToEntity(UserPreferencesDTO userPreferencesDTO, UUID userId);
}