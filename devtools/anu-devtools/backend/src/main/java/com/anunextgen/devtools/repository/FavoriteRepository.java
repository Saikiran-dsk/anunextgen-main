package com.anunextgen.devtools.repository;

import com.anunextgen.devtools.entity.Favorite;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Favorite Repository
 * 
 * Provides data access operations for Favorite entities.
 */
@Repository
public interface FavoriteRepository extends JpaRepository<Favorite, UUID> {
    
    /**
     * Find favorites by user
     */
    List<Favorite> findByUserOrderByLastUsedDesc(User user);
    
    /**
     * Find favorites by user with pagination
     */
    Page<Favorite> findByUserOrderByLastUsedDesc(User user, Pageable pageable);
    
    /**
     * Find favorites by user and tool
     */
    Favorite findByUserAndToolId(User user, String toolId);
    
    /**
     * Find favorites by tool
     */
    List<Favorite> findByToolId(String toolId);
    
    /**
     * Find favorites by user with high usage count
     */
    @Query("SELECT f FROM Favorite f WHERE f.user = :user ORDER BY f.usageCount DESC, f.lastUsed DESC")
    List<Favorite> findTopFavoritesByUser(@Param("user") User user);
    
    /**
     * Find favorites by user with pagination and sorting
     */
    @Query("SELECT f FROM Favorite f WHERE f.user = :user ORDER BY f.usageCount DESC, f.lastUsed DESC")
    Page<Favorite> findTopFavoritesByUser(@Param("user") User user, Pageable pageable);
    
    /**
     * Find recently used favorites by user
     */
    @Query("SELECT f FROM Favorite f WHERE f.user = :user AND f.lastUsed >= :since ORDER BY f.lastUsed DESC")
    List<Favorite> findRecentFavoritesByUser(@Param("user") User user, @Param("since") java.time.LocalDateTime since);
    
    /**
     * Find favorites by tool with usage statistics
     */
    @Query("SELECT f.toolId, COUNT(f), SUM(f.usageCount) FROM Favorite f GROUP BY f.toolId ORDER BY SUM(f.usageCount) DESC")
    List<Object[]> getFavoriteToolStatistics();
    
    /**
     * Find top favorite tools by user count
     */
    @Query("SELECT f.toolId, COUNT(DISTINCT f.user) FROM Favorite f GROUP BY f.toolId ORDER BY COUNT(DISTINCT f.user) DESC")
    List<Object[]> getTopFavoriteTools();
    
    /**
     * Find favorites by user and tool name containing text
     */
    @Query("SELECT f FROM Favorite f WHERE f.user = :user AND f.name LIKE %:name%")
    List<Favorite> findByUserAndNameContaining(@Param("user") User user, @Param("name") String name);
    
    /**
     * Count favorites by user
     */
    long countByUser(User user);
    
    /**
     * Count favorites by tool
     */
    long countByToolId(String toolId);
    
    /**
     * Find favorites by tenant (through user)
     */
    @Query("SELECT f FROM Favorite f WHERE f.user.tenantId = :tenantId")
    List<Favorite> findByTenantId(@Param("tenantId") String tenantId);
    
    /**
     * Find favorites by tenant with pagination
     */
    @Query("SELECT f FROM Favorite f WHERE f.user.tenantId = :tenantId")
    Page<Favorite> findByTenantId(@Param("tenantId") String tenantId, Pageable pageable);
    
    /**
     * Delete favorites by user
     */
    void deleteByUser(User user);
    
    /**
     * Delete favorites by tool
     */
    void deleteByToolId(String toolId);
}