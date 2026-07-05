package com.anunextgen.devtools.controller;

import com.anunextgen.devtools.dto.CreateFavoriteRequest;
import com.anunextgen.devtools.dto.FavoriteDTO;
import com.anunextgen.devtools.service.FavoriteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Favorite Controller
 * 
 * REST API endpoints for favorite management.
 */
@RestController
@RequestMapping("/api/v1/favorites")
@CrossOrigin(origins = "${cors.allowed-origins}")
public class FavoriteController {
    
    private final FavoriteService favoriteService;
    
    @Autowired
    public FavoriteController(FavoriteService favoriteService) {
        this.favoriteService = favoriteService;
    }
    
    /**
     * Create a new favorite
     */
    @PostMapping
    public ResponseEntity<FavoriteDTO> createFavorite(@RequestBody CreateFavoriteRequest request,
                                                     @RequestHeader("X-User-ID") UUID userId,
                                                     @RequestHeader("X-Tenant-ID") String tenantId) {
        FavoriteDTO createdFavorite = favoriteService.createFavorite(request, userId, tenantId);
        return new ResponseEntity<>(createdFavorite, HttpStatus.CREATED);
    }
    
    /**
     * Get favorite by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<FavoriteDTO> getFavoriteById(@PathVariable UUID id,
                                                      @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<FavoriteDTO> favorite = favoriteService.getFavoriteById(id, tenantId);
        return favorite.map(ResponseEntity::ok)
                      .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Get favorites by user
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<FavoriteDTO>> getFavoritesByUser(@PathVariable UUID userId,
                                                               @RequestHeader("X-Tenant-ID") String tenantId) {
        List<FavoriteDTO> favorites = favoriteService.getFavoritesByUser(userId, tenantId);
        return ResponseEntity.ok(favorites);
    }
    
    /**
     * Get favorites by user with pagination
     */
    @GetMapping("/user/{userId}/page")
    public ResponseEntity<Page<FavoriteDTO>> getFavoritesByUserWithPagination(@PathVariable UUID userId,
                                                                             @RequestHeader("X-Tenant-ID") String tenantId,
                                                                             Pageable pageable) {
        Page<FavoriteDTO> favorites = favoriteService.getFavoritesByUser(userId, tenantId, pageable);
        return ResponseEntity.ok(favorites);
    }
    
    /**
     * Get favorite by user and tool
     */
    @GetMapping("/user/{userId}/tool/{toolId}")
    public ResponseEntity<FavoriteDTO> getFavoriteByUserAndTool(@PathVariable UUID userId,
                                                               @PathVariable String toolId,
                                                               @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<FavoriteDTO> favorite = favoriteService.getFavoriteByUserAndTool(userId, toolId, tenantId);
        return favorite.map(ResponseEntity::ok)
                      .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Get favorites by tool
     */
    @GetMapping("/tool/{toolId}")
    public ResponseEntity<List<FavoriteDTO>> getFavoritesByTool(@PathVariable String toolId,
                                                               @RequestHeader("X-Tenant-ID") String tenantId) {
        List<FavoriteDTO> favorites = favoriteService.getFavoritesByTool(toolId, tenantId);
        return ResponseEntity.ok(favorites);
    }
    
    /**
     * Get top favorites by user (by usage count)
     */
    @GetMapping("/user/{userId}/top")
    public ResponseEntity<List<FavoriteDTO>> getTopFavoritesByUser(@PathVariable UUID userId,
                                                                  @RequestHeader("X-Tenant-ID") String tenantId) {
        List<FavoriteDTO> favorites = favoriteService.getTopFavoritesByUser(userId, tenantId);
        return ResponseEntity.ok(favorites);
    }
    
    /**
     * Get top favorites by user with pagination
     */
    @GetMapping("/user/{userId}/top/page")
    public ResponseEntity<Page<FavoriteDTO>> getTopFavoritesByUserWithPagination(@PathVariable UUID userId,
                                                                                @RequestHeader("X-Tenant-ID") String tenantId,
                                                                                Pageable pageable) {
        Page<FavoriteDTO> favorites = favoriteService.getTopFavoritesByUser(userId, tenantId, pageable);
        return ResponseEntity.ok(favorites);
    }
    
    /**
     * Get recent favorites by user
     */
    @GetMapping("/user/{userId}/recent")
    public ResponseEntity<List<FavoriteDTO>> getRecentFavoritesByUser(@PathVariable UUID userId,
                                                                     @RequestHeader("X-Tenant-ID") String tenantId,
                                                                     @RequestParam(defaultValue = "7") int days) {
        List<FavoriteDTO> favorites = favoriteService.getRecentFavoritesByUser(userId, tenantId, days);
        return ResponseEntity.ok(favorites);
    }
    
    /**
     * Update favorite
     */
    @PutMapping("/{id}")
    public ResponseEntity<FavoriteDTO> updateFavorite(@PathVariable UUID id,
                                                     @RequestBody CreateFavoriteRequest request,
                                                     @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<FavoriteDTO> updatedFavorite = favoriteService.updateFavorite(id, request, tenantId);
        return updatedFavorite.map(ResponseEntity::ok)
                             .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Delete favorite
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFavorite(@PathVariable UUID id,
                                              @RequestHeader("X-Tenant-ID") String tenantId) {
        boolean deleted = favoriteService.deleteFavorite(id, tenantId);
        return deleted ? ResponseEntity.noContent().build() 
                      : ResponseEntity.notFound().build();
    }
    
    /**
     * Delete favorite by user and tool
     */
    @DeleteMapping("/user/{userId}/tool/{toolId}")
    public ResponseEntity<Void> deleteFavoriteByUserAndTool(@PathVariable UUID userId,
                                                           @PathVariable String toolId,
                                                           @RequestHeader("X-Tenant-ID") String tenantId) {
        boolean deleted = favoriteService.deleteFavoriteByUserAndTool(userId, toolId, tenantId);
        return deleted ? ResponseEntity.noContent().build() 
                      : ResponseEntity.notFound().build();
    }
    
    /**
     * Update last used time and increment usage count
     */
    @PostMapping("/{id}/last-used")
    public ResponseEntity<FavoriteDTO> updateLastUsed(@PathVariable UUID id,
                                                     @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<FavoriteDTO> updatedFavorite = favoriteService.updateLastUsed(id, tenantId);
        return updatedFavorite.map(ResponseEntity::ok)
                             .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Get favorite tool statistics
     */
    @GetMapping("/tool-statistics")
    public ResponseEntity<List<Object[]>> getFavoriteToolStatistics(@RequestHeader("X-Tenant-ID") String tenantId) {
        List<Object[]> statistics = favoriteService.getFavoriteToolStatistics(tenantId);
        return ResponseEntity.ok(statistics);
    }
    
    /**
     * Get top favorite tools by user count
     */
    @GetMapping("/top-tools")
    public ResponseEntity<List<Object[]>> getTopFavoriteTools(@RequestHeader("X-Tenant-ID") String tenantId) {
        List<Object[]> tools = favoriteService.getTopFavoriteTools(tenantId);
        return ResponseEntity.ok(tools);
    }
    
    /**
     * Search favorites by name for a user
     */
    @GetMapping("/user/{userId}/search")
    public ResponseEntity<List<FavoriteDTO>> searchFavoritesByName(@PathVariable UUID userId,
                                                                  @RequestHeader("X-Tenant-ID") String tenantId,
                                                                  @RequestParam String name) {
        List<FavoriteDTO> favorites = favoriteService.searchFavoritesByName(userId, tenantId, name);
        return ResponseEntity.ok(favorites);
    }
    
    /**
     * Get favorites by tenant
     */
    @GetMapping("/tenant")
    public ResponseEntity<List<FavoriteDTO>> getFavoritesByTenant(@RequestHeader("X-Tenant-ID") String tenantId) {
        List<FavoriteDTO> favorites = favoriteService.getFavoritesByTenant(tenantId);
        return ResponseEntity.ok(favorites);
    }
    
    /**
     * Get favorites by tenant with pagination
     */
    @GetMapping("/tenant/page")
    public ResponseEntity<Page<FavoriteDTO>> getFavoritesByTenantWithPagination(@RequestHeader("X-Tenant-ID") String tenantId,
                                                                               Pageable pageable) {
        Page<FavoriteDTO> favorites = favoriteService.getFavoritesByTenant(tenantId, pageable);
        return ResponseEntity.ok(favorites);
    }
    
    /**
     * Count favorites by user
     */
    @GetMapping("/user/{userId}/count")
    public ResponseEntity<Long> countFavoritesByUser(@PathVariable UUID userId,
                                                    @RequestHeader("X-Tenant-ID") String tenantId) {
        long count = favoriteService.countFavoritesByUser(userId, tenantId);
        return ResponseEntity.ok(count);
    }
    
    /**
     * Count favorites by tool
     */
    @GetMapping("/tool/{toolId}/count")
    public ResponseEntity<Long> countFavoritesByTool(@PathVariable String toolId,
                                                    @RequestHeader("X-Tenant-ID") String tenantId) {
        long count = favoriteService.countFavoritesByTool(toolId, tenantId);
        return ResponseEntity.ok(count);
    }
}