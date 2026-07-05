package com.anunextgen.devtools.service;

import com.anunextgen.devtools.dto.CreateFavoriteRequest;
import com.anunextgen.devtools.dto.FavoriteDTO;
import com.anunextgen.devtools.entity.Favorite;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Favorite Service Interface
 * 
 * Defines business operations for favorite management.
 */
public interface FavoriteService {
    
    /**
     * Create a new favorite
     */
    FavoriteDTO createFavorite(CreateFavoriteRequest request, UUID userId, String tenantId);
    
    /**
     * Get favorite by ID
     */
    Optional<FavoriteDTO> getFavoriteById(UUID id, String tenantId);
    
    /**
     * Get favorites by user
     */
    List<FavoriteDTO> getFavoritesByUser(UUID userId, String tenantId);
    
    /**
     * Get favorites by user with pagination
     */
    Page<FavoriteDTO> getFavoritesByUser(UUID userId, String tenantId, Pageable pageable);
    
    /**
     * Get favorite by user and tool
     */
    Optional<FavoriteDTO> getFavoriteByUserAndTool(UUID userId, String toolId, String tenantId);
    
    /**
     * Get favorites by tool
     */
    List<FavoriteDTO> getFavoritesByTool(String toolId, String tenantId);
    
    /**
     * Get top favorites by user (by usage count)
     */
    List<FavoriteDTO> getTopFavoritesByUser(UUID userId, String tenantId);
    
    /**
     * Get top favorites by user with pagination
     */
    Page<FavoriteDTO> getTopFavoritesByUser(UUID userId, String tenantId, Pageable pageable);
    
    /**
     * Get recent favorites by user
     */
    List<FavoriteDTO> getRecentFavoritesByUser(UUID userId, String tenantId, int days);
    
    /**
     * Update favorite
     */
    Optional<FavoriteDTO> updateFavorite(UUID id, CreateFavoriteRequest request, String tenantId);
    
    /**
     * Delete favorite
     */
    boolean deleteFavorite(UUID id, String tenantId);
    
    /**
     * Delete favorite by user and tool
     */
    boolean deleteFavoriteByUserAndTool(UUID userId, String toolId, String tenantId);
    
    /**
     * Update last used time and increment usage count
     */
    Optional<FavoriteDTO> updateLastUsed(UUID id, String tenantId);
    
    /**
     * Get favorite tool statistics
     */
    List<Object[]> getFavoriteToolStatistics(String tenantId);
    
    /**
     * Get top favorite tools by user count
     */
    List<Object[]> getTopFavoriteTools(String tenantId);
    
    /**
     * Search favorites by name for a user
     */
    List<FavoriteDTO> searchFavoritesByName(UUID userId, String tenantId, String name);
    
    /**
     * Get favorites by tenant
     */
    List<FavoriteDTO> getFavoritesByTenant(String tenantId);
    
    /**
     * Get favorites by tenant with pagination
     */
    Page<FavoriteDTO> getFavoritesByTenant(String tenantId, Pageable pageable);
    
    /**
     * Count favorites by user
     */
    long countFavoritesByUser(UUID userId, String tenantId);
    
    /**
     * Count favorites by tool
     */
    long countFavoritesByTool(String toolId, String tenantId);
    
    /**
     * Check if favorite exists by user and tool
     */
    boolean existsByUserAndTool(UUID userId, String toolId, String tenantId);
    
    /**
     * Convert entity to DTO
     */
    FavoriteDTO convertToDTO(Favorite favorite);
    
    /**
     * Convert DTO to entity
     */
    Favorite convertToEntity(FavoriteDTO favoriteDTO, UUID userId);
}