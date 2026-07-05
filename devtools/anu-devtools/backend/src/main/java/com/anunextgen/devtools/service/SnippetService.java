package com.anunextgen.devtools.service;

import com.anunextgen.devtools.dto.CreateSnippetRequest;
import com.anunextgen.devtools.dto.SnippetDTO;
import com.anunextgen.devtools.entity.Snippet;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Snippet Service Interface
 * 
 * Defines business operations for snippet management.
 */
public interface SnippetService {
    
    /**
     * Create a new snippet
     */
    SnippetDTO createSnippet(CreateSnippetRequest request, UUID userId, String tenantId);
    
    /**
     * Get snippet by ID
     */
    Optional<SnippetDTO> getSnippetById(UUID id, String tenantId);
    
    /**
     * Get snippets by user
     */
    List<SnippetDTO> getSnippetsByUser(UUID userId, String tenantId);
    
    /**
     * Get snippets by user with pagination
     */
    Page<SnippetDTO> getSnippetsByUser(UUID userId, String tenantId, Pageable pageable);
    
    /**
     * Get snippets by user and tool
     */
    List<SnippetDTO> getSnippetsByUserAndTool(UUID userId, String toolId, String tenantId);
    
    /**
     * Get snippets by user and tool with pagination
     */
    Page<SnippetDTO> getSnippetsByUserAndTool(UUID userId, String toolId, String tenantId, Pageable pageable);
    
    /**
     * Get public snippets
     */
    List<SnippetDTO> getPublicSnippets(String tenantId);
    
    /**
     * Get public snippets with pagination
     */
    Page<SnippetDTO> getPublicSnippets(String tenantId, Pageable pageable);
    
    /**
     * Get snippets by tool
     */
    List<SnippetDTO> getSnippetsByTool(String toolId, String tenantId);
    
    /**
     * Get snippets by tool with pagination
     */
    Page<SnippetDTO> getSnippetsByTool(String toolId, String tenantId, Pageable pageable);
    
    /**
     * Get recent snippets by user
     */
    List<SnippetDTO> getRecentSnippetsByUser(UUID userId, String tenantId, int days);
    
    /**
     * Get top snippets by user (by usage count)
     */
    List<SnippetDTO> getTopSnippetsByUser(UUID userId, String tenantId);
    
    /**
     * Update snippet
     */
    Optional<SnippetDTO> updateSnippet(UUID id, CreateSnippetRequest request, String tenantId);
    
    /**
     * Delete snippet
     */
    boolean deleteSnippet(UUID id, String tenantId);
    
    /**
     * Delete snippets by user
     */
    void deleteSnippetsByUser(UUID userId, String tenantId);
    
    /**
     * Delete snippets by tool
     */
    void deleteSnippetsByTool(String toolId, String tenantId);
    
    /**
     * Update last used time and increment usage count
     */
    Optional<SnippetDTO> updateLastUsed(UUID id, String tenantId);
    
    /**
     * Search snippets by name for a user
     */
    List<SnippetDTO> searchSnippetsByName(UUID userId, String tenantId, String name);
    
    /**
     * Search snippets by content for a user
     */
    List<SnippetDTO> searchSnippetsByContent(UUID userId, String tenantId, String content);
    
    /**
     * Search snippets by tags for a user
     */
    List<SnippetDTO> searchSnippetsByTags(UUID userId, String tenantId, String tag);
    
    /**
     * Get snippets by content type for a user
     */
    List<SnippetDTO> getSnippetsByContentType(UUID userId, String tenantId, String contentType);
    
    /**
     * Get snippets by tenant
     */
    List<SnippetDTO> getSnippetsByTenant(String tenantId);
    
    /**
     * Get snippets by tenant with pagination
     */
    Page<SnippetDTO> getSnippetsByTenant(String tenantId, Pageable pageable);
    
    /**
     * Count snippets by user
     */
    long countSnippetsByUser(UUID userId, String tenantId);
    
    /**
     * Count public snippets
     */
    long countPublicSnippets(String tenantId);
    
    /**
     * Count snippets by tool
     */
    long countSnippetsByTool(String toolId, String tenantId);
    
    /**
     * Check if snippet exists by name and user
     */
    boolean existsByNameAndUser(String name, UUID userId, String tenantId);
    
    /**
     * Add tag to snippet
     */
    Optional<SnippetDTO> addTagToSnippet(UUID id, String tag, String tenantId);
    
    /**
     * Remove tag from snippet
     */
    Optional<SnippetDTO> removeTagFromSnippet(UUID id, String tag, String tenantId);
    
    /**
     * Convert entity to DTO
     */
    SnippetDTO convertToDTO(Snippet snippet);
    
    /**
     * Convert DTO to entity
     */
    Snippet convertToEntity(SnippetDTO snippetDTO, UUID userId);
}