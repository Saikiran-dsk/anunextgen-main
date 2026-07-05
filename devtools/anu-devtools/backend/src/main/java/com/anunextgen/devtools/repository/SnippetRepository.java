package com.anunextgen.devtools.repository;

import com.anunextgen.devtools.entity.Snippet;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Snippet Repository
 * 
 * Provides data access operations for Snippet entities.
 */
@Repository
public interface SnippetRepository extends JpaRepository<Snippet, UUID> {
    
    /**
     * Find snippets by user
     */
    List<Snippet> findByUserOrderByLastUsedDesc(User user);
    
    /**
     * Find snippets by user with pagination
     */
    Page<Snippet> findByUserOrderByLastUsedDesc(User user, Pageable pageable);
    
    /**
     * Find snippets by user and tool
     */
    List<Snippet> findByUserAndToolIdOrderByLastUsedDesc(User user, String toolId);
    
    /**
     * Find snippets by user and tool with pagination
     */
    Page<Snippet> findByUserAndToolIdOrderByLastUsedDesc(User user, String toolId, Pageable pageable);
    
    /**
     * Find public snippets
     */
    List<Snippet> findByIsPublicTrueOrderByLastUsedDesc();
    
    /**
     * Find public snippets with pagination
     */
    Page<Snippet> findByIsPublicTrueOrderByLastUsedDesc(Pageable pageable);
    
    /**
     * Find snippets by tool
     */
    List<Snippet> findByToolIdOrderByLastUsedDesc(String toolId);
    
    /**
     * Find snippets by tool with pagination
     */
    Page<Snippet> findByToolIdOrderByLastUsedDesc(String toolId, Pageable pageable);
    
    /**
     * Find snippets by name containing text
     */
    @Query("SELECT s FROM Snippet s WHERE s.name LIKE %:name% AND s.user = :user")
    List<Snippet> findByNameContainingAndUser(@Param("name") String name, @Param("user") User user);
    
    /**
     * Find snippets by content containing text
     */
    @Query("SELECT s FROM Snippet s WHERE s.content LIKE %:content% AND s.user = :user")
    List<Snippet> findByContentContainingAndUser(@Param("content") String content, @Param("user") User user);
    
    /**
     * Find snippets by tags
     */
    @Query("SELECT s FROM Snippet s WHERE s.tags LIKE %:tag% AND s.user = :user")
    List<Snippet> findByTagsContainingAndUser(@Param("tag") String tag, @Param("user") User user);
    
    /**
     * Find snippets by content type
     */
    @Query("SELECT s FROM Snippet s WHERE s.contentType = :contentType AND s.user = :user")
    List<Snippet> findByContentTypeAndUser(@Param("contentType") String contentType, @Param("user") User user);
    
    /**
     * Find recent snippets by user
     */
    @Query("SELECT s FROM Snippet s WHERE s.user = :user AND s.lastUsed >= :since ORDER BY s.lastUsed DESC")
    List<Snippet> findRecentSnippetsByUser(@Param("user") User user, @Param("since") java.time.LocalDateTime since);
    
    /**
     * Find top snippets by usage count
     */
    @Query("SELECT s FROM Snippet s WHERE s.user = :user ORDER BY s.usageCount DESC, s.lastUsed DESC")
    List<Snippet> findTopSnippetsByUser(@Param("user") User user);
    
    /**
     * Find snippets by tenant (through user)
     */
    @Query("SELECT s FROM Snippet s WHERE s.user.tenantId = :tenantId")
    List<Snippet> findByTenantId(@Param("tenantId") String tenantId);
    
    /**
     * Find snippets by tenant with pagination
     */
    @Query("SELECT s FROM Snippet s WHERE s.user.tenantId = :tenantId")
    Page<Snippet> findByTenantId(@Param("tenantId") String tenantId, Pageable pageable);
    
    /**
     * Count snippets by user
     */
    long countByUser(User user);
    
    /**
     * Count public snippets
     */
    long countByIsPublicTrue();
    
    /**
     * Count snippets by tool
     */
    long countByToolId(String toolId);
    
    /**
     * Find snippets by name and user
     */
    Snippet findByNameAndUser(String name, User user);
    
    /**
     * Find snippets by tool and content type
     */
    @Query("SELECT s FROM Snippet s WHERE s.toolId = :toolId AND s.contentType = :contentType AND s.user = :user")
    List<Snippet> findByToolIdAndContentTypeAndUser(@Param("toolId") String toolId, @Param("contentType") String contentType, @Param("user") User user);
    
    /**
     * Delete snippets by user
     */
    void deleteByUser(User user);
    
    /**
     * Delete snippets by tool
     */
    void deleteByToolId(String toolId);
}