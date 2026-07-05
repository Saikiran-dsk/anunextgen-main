package com.anunextgen.devtools.controller;

import com.anunextgen.devtools.dto.UpdateUserPreferencesRequest;
import com.anunextgen.devtools.dto.UserPreferencesDTO;
import com.anunextgen.devtools.service.UserPreferencesService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * User Preferences Controller
 * 
 * REST API endpoints for user preferences management.
 */
@RestController
@RequestMapping("/api/v1/user-preferences")
@CrossOrigin(origins = "${cors.allowed-origins}")
public class UserPreferencesController {
    
    private final UserPreferencesService userPreferencesService;
    
    @Autowired
    public UserPreferencesController(UserPreferencesService userPreferencesService) {
        this.userPreferencesService = userPreferencesService;
    }
    
    /**
     * Get user preferences
     */
    @GetMapping("/{userId}")
    public ResponseEntity<UserPreferencesDTO> getUserPreferences(@PathVariable UUID userId,
                                                                @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> preferences = userPreferencesService.getUserPreferences(userId, tenantId);
        return preferences.map(ResponseEntity::ok)
                         .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Create user preferences
     */
    @PostMapping("/{userId}")
    public ResponseEntity<UserPreferencesDTO> createUserPreferences(@PathVariable UUID userId,
                                                                  @RequestBody UpdateUserPreferencesRequest request,
                                                                  @RequestHeader("X-Tenant-ID") String tenantId) {
        UserPreferencesDTO createdPreferences = userPreferencesService.createUserPreferences(request, userId, tenantId);
        return new ResponseEntity<>(createdPreferences, HttpStatus.CREATED);
    }
    
    /**
     * Update user preferences
     */
    @PutMapping("/{userId}")
    public ResponseEntity<UserPreferencesDTO> updateUserPreferences(@PathVariable UUID userId,
                                                                  @RequestBody UpdateUserPreferencesRequest request,
                                                                  @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateUserPreferences(userId, request, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Delete user preferences
     */
    @DeleteMapping("/{userId}")
    public ResponseEntity<Void> deleteUserPreferences(@PathVariable UUID userId,
                                                     @RequestHeader("X-Tenant-ID") String tenantId) {
        boolean deleted = userPreferencesService.deleteUserPreferences(userId, tenantId);
        return deleted ? ResponseEntity.noContent().build() 
                      : ResponseEntity.notFound().build();
    }
    
    /**
     * Update theme
     */
    @PutMapping("/{userId}/theme")
    public ResponseEntity<UserPreferencesDTO> updateTheme(@PathVariable UUID userId,
                                                         @RequestParam String theme,
                                                         @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateTheme(userId, theme, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update language
     */
    @PutMapping("/{userId}/language")
    public ResponseEntity<UserPreferencesDTO> updateLanguage(@PathVariable UUID userId,
                                                            @RequestParam String language,
                                                            @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateLanguage(userId, language, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update font size
     */
    @PutMapping("/{userId}/font-size")
    public ResponseEntity<UserPreferencesDTO> updateFontSize(@PathVariable UUID userId,
                                                            @RequestParam int fontSize,
                                                            @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateFontSize(userId, fontSize, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update font family
     */
    @PutMapping("/{userId}/font-family")
    public ResponseEntity<UserPreferencesDTO> updateFontFamily(@PathVariable UUID userId,
                                                              @RequestParam String fontFamily,
                                                              @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateFontFamily(userId, fontFamily, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update auto save setting
     */
    @PutMapping("/{userId}/auto-save")
    public ResponseEntity<UserPreferencesDTO> updateAutoSave(@PathVariable UUID userId,
                                                            @RequestParam boolean autoSave,
                                                            @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateAutoSave(userId, autoSave, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update auto format setting
     */
    @PutMapping("/{userId}/auto-format")
    public ResponseEntity<UserPreferencesDTO> updateAutoFormat(@PathVariable UUID userId,
                                                              @RequestParam boolean autoFormat,
                                                              @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateAutoFormat(userId, autoFormat, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update show line numbers setting
     */
    @PutMapping("/{userId}/show-line-numbers")
    public ResponseEntity<UserPreferencesDTO> updateShowLineNumbers(@PathVariable UUID userId,
                                                                   @RequestParam boolean showLineNumbers,
                                                                   @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateShowLineNumbers(userId, showLineNumbers, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update word wrap setting
     */
    @PutMapping("/{userId}/word-wrap")
    public ResponseEntity<UserPreferencesDTO> updateWordWrap(@PathVariable UUID userId,
                                                            @RequestParam boolean wordWrap,
                                                            @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateWordWrap(userId, wordWrap, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update tab size
     */
    @PutMapping("/{userId}/tab-size")
    public ResponseEntity<UserPreferencesDTO> updateTabSize(@PathVariable UUID userId,
                                                           @RequestParam int tabSize,
                                                           @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateTabSize(userId, tabSize, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update insert spaces setting
     */
    @PutMapping("/{userId}/insert-spaces")
    public ResponseEntity<UserPreferencesDTO> updateInsertSpaces(@PathVariable UUID userId,
                                                                @RequestParam boolean insertSpaces,
                                                                @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateInsertSpaces(userId, insertSpaces, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Add recent tool
     */
    @PostMapping("/{userId}/recent-tools/{toolId}")
    public ResponseEntity<UserPreferencesDTO> addRecentTool(@PathVariable UUID userId,
                                                           @PathVariable String toolId,
                                                           @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.addRecentTool(userId, toolId, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update default tool options
     */
    @PutMapping("/{userId}/default-tool-options")
    public ResponseEntity<UserPreferencesDTO> updateDefaultToolOptions(@PathVariable UUID userId,
                                                                      @RequestParam String defaultToolOptions,
                                                                      @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateDefaultToolOptions(userId, defaultToolOptions, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update notifications enabled setting
     */
    @PutMapping("/{userId}/notifications-enabled")
    public ResponseEntity<UserPreferencesDTO> updateNotificationsEnabled(@PathVariable UUID userId,
                                                                        @RequestParam boolean notificationsEnabled,
                                                                        @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateNotificationsEnabled(userId, notificationsEnabled, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update email notifications setting
     */
    @PutMapping("/{userId}/email-notifications")
    public ResponseEntity<UserPreferencesDTO> updateEmailNotifications(@PathVariable UUID userId,
                                                                      @RequestParam boolean emailNotifications,
                                                                      @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateEmailNotifications(userId, emailNotifications, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update keyboard shortcuts
     */
    @PutMapping("/{userId}/keyboard-shortcuts")
    public ResponseEntity<UserPreferencesDTO> updateKeyboardShortcuts(@PathVariable UUID userId,
                                                                     @RequestParam String keyboardShortcuts,
                                                                     @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateKeyboardShortcuts(userId, keyboardShortcuts, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update analytics enabled setting
     */
    @PutMapping("/{userId}/analytics-enabled")
    public ResponseEntity<UserPreferencesDTO> updateAnalyticsEnabled(@PathVariable UUID userId,
                                                                    @RequestParam boolean analyticsEnabled,
                                                                    @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateAnalyticsEnabled(userId, analyticsEnabled, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update privacy mode setting
     */
    @PutMapping("/{userId}/privacy-mode")
    public ResponseEntity<UserPreferencesDTO> updatePrivacyMode(@PathVariable UUID userId,
                                                               @RequestParam boolean privacyMode,
                                                               @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updatePrivacyMode(userId, privacyMode, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update metadata
     */
    @PutMapping("/{userId}/metadata")
    public ResponseEntity<UserPreferencesDTO> updateMetadata(@PathVariable UUID userId,
                                                            @RequestParam String metadata,
                                                            @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserPreferencesDTO> updatedPreferences = userPreferencesService.updateMetadata(userId, metadata, tenantId);
        return updatedPreferences.map(ResponseEntity::ok)
                                .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Get preferences by theme
     */
    @GetMapping("/theme/{theme}")
    public ResponseEntity<List<UserPreferencesDTO>> getPreferencesByTheme(@PathVariable String theme) {
        List<UserPreferencesDTO> preferences = userPreferencesService.getPreferencesByTheme(theme);
        return ResponseEntity.ok(preferences);
    }
    
    /**
     * Get preferences by language
     */
    @GetMapping("/language/{language}")
    public ResponseEntity<List<UserPreferencesDTO>> getPreferencesByLanguage(@PathVariable String language) {
        List<UserPreferencesDTO> preferences = userPreferencesService.getPreferencesByLanguage(language);
        return ResponseEntity.ok(preferences);
    }
    
    /**
     * Get preferences by tenant
     */
    @GetMapping("/tenant/{tenantId}")
    public ResponseEntity<List<UserPreferencesDTO>> getPreferencesByTenant(@PathVariable String tenantId) {
        List<UserPreferencesDTO> preferences = userPreferencesService.getPreferencesByTenant(tenantId);
        return ResponseEntity.ok(preferences);
    }
    
    /**
     * Get preferences with analytics enabled
     */
    @GetMapping("/analytics-enabled")
    public ResponseEntity<List<UserPreferencesDTO>> getPreferencesWithAnalyticsEnabled() {
        List<UserPreferencesDTO> preferences = userPreferencesService.getPreferencesWithAnalyticsEnabled();
        return ResponseEntity.ok(preferences);
    }
    
    /**
     * Get preferences with notifications enabled
     */
    @GetMapping("/notifications-enabled")
    public ResponseEntity<List<UserPreferencesDTO>> getPreferencesWithNotificationsEnabled() {
        List<UserPreferencesDTO> preferences = userPreferencesService.getPreferencesWithNotificationsEnabled();
        return ResponseEntity.ok(preferences);
    }
    
    /**
     * Get preferences with auto save enabled
     */
    @GetMapping("/auto-save-enabled")
    public ResponseEntity<List<UserPreferencesDTO>> getPreferencesWithAutoSaveEnabled() {
        List<UserPreferencesDTO> preferences = userPreferencesService.getPreferencesWithAutoSaveEnabled();
        return ResponseEntity.ok(preferences);
    }
    
    /**
     * Get preferences with auto format enabled
     */
    @GetMapping("/auto-format-enabled")
    public ResponseEntity<List<UserPreferencesDTO>> getPreferencesWithAutoFormatEnabled() {
        List<UserPreferencesDTO> preferences = userPreferencesService.getPreferencesWithAutoFormatEnabled();
        return ResponseEntity.ok(preferences);
    }
    
    /**
     * Count preferences by theme
     */
    @GetMapping("/count-by-theme")
    public ResponseEntity<List<Object[]>> countPreferencesByTheme() {
        List<Object[]> counts = userPreferencesService.countPreferencesByTheme();
        return ResponseEntity.ok(counts);
    }
    
    /**
     * Count preferences by language
     */
    @GetMapping("/count-by-language")
    public ResponseEntity<List<Object[]>> countPreferencesByLanguage() {
        List<Object[]> counts = userPreferencesService.countPreferencesByLanguage();
        return ResponseEntity.ok(counts);
    }
}