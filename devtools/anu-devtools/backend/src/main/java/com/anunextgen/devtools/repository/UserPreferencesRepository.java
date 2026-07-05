package com.anunextgen.devtools.repository;

import com.anunextgen.devtools.entity.UserPreferences;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * UserPreferences Repository
 * 
 * Provides data access operations for UserPreferences entities.
 */
@Repository
public interface UserPreferencesRepository extends JpaRepository<UserPreferences, UUID> {
    
    /**
     * Find preferences by user
     */
    Optional<UserPreferences> findByUser(User user);
    
    /**
     * Find preferences by user ID
     */
    Optional<UserPreferences> findByUserId(UUID userId);
    
    /**
     * Check if preferences exist for user
     */
    boolean existsByUser(User user);
    
    /**
     * Delete preferences by user
     */
    void deleteByUser(User user);
    
    /**
     * Find preferences by theme
     */
    @Query("SELECT p FROM UserPreferences p WHERE p.theme = :theme")
    java.util.List<UserPreferences> findByTheme(@Param("theme") String theme);
    
    /**
     * Find preferences by language
     */
    @Query("SELECT p FROM UserPreferences p WHERE p.language = :language")
    java.util.List<UserPreferences> findByLanguage(@Param("language") String language);
    
    /**
     * Find preferences by tenant (through user)
     */
    @Query("SELECT p FROM UserPreferences p WHERE p.user.tenantId = :tenantId")
    java.util.List<UserPreferences> findByTenantId(@Param("tenantId") String tenantId);
    
    /**
     * Count preferences by theme
     */
    @Query("SELECT p.theme, COUNT(p) FROM UserPreferences p GROUP BY p.theme")
    java.util.List<Object[]> countByTheme();
    
    /**
     * Count preferences by language
     */
    @Query("SELECT p.language, COUNT(p) FROM UserPreferences p GROUP BY p.language")
    java.util.List<Object[]> countByLanguage();
    
    /**
     * Find preferences with analytics enabled
     */
    @Query("SELECT p FROM UserPreferences p WHERE p.analyticsEnabled = true")
    java.util.List<UserPreferences> findByAnalyticsEnabledTrue();
    
    /**
     * Find preferences with notifications enabled
     */
    @Query("SELECT p FROM UserPreferences p WHERE p.notificationsEnabled = true")
    java.util.List<UserPreferences> findByNotificationsEnabledTrue();
    
    /**
     * Find preferences with auto-save enabled
     */
    @Query("SELECT p FROM UserPreferences p WHERE p.autoSave = true")
    java.util.List<UserPreferences> findByAutoSaveTrue();
    
    /**
     * Find preferences with auto-format enabled
     */
    @Query("SELECT p FROM UserPreferences p WHERE p.autoFormat = true")
    java.util.List<UserPreferences> findByAutoFormatTrue();
}