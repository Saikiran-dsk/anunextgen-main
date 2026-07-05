package com.anunextgen.devtools.controller;

import com.anunextgen.devtools.dto.CreateSnippetRequest;
import com.anunextgen.devtools.dto.SnippetDTO;
import com.anunextgen.devtools.service.SnippetService;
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
 * Snippet Controller
 * 
 * REST API endpoints for snippet management.
 */
@RestController
@RequestMapping("/api/v1/snippets")
@CrossOrigin(origins = "${cors.allowed-origins}")
public class SnippetController {
    
    private final SnippetService snippetService;
    
    @Autowired
    public SnippetController(SnippetService snippetService) {
        this.snippetService = snippetService;
    }
    
    /**
     * Create a new snippet
     */
    @PostMapping
    public ResponseEntity<SnippetDTO> createSnippet(@RequestBody CreateSnippetRequest request,
                                                   @RequestHeader("X-User-ID") UUID userId,
                                                   @RequestHeader("X-Tenant-ID") String tenantId) {
        SnippetDTO createdSnippet = snippetService.createSnippet(request, userId, tenantId);
        return new ResponseEntity<>(createdSnippet, HttpStatus.CREATED);
    }
    
    /**
     * Get snippet by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<SnippetDTO> getSnippetById(@PathVariable UUID id,
                                                    @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<SnippetDTO> snippet = snippetService.getSnippetById(id, tenantId);
        return snippet.map(ResponseEntity::ok)
                     .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Get snippets by user
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<SnippetDTO>> getSnippetsByUser(@PathVariable UUID userId,
                                                             @RequestHeader("X-Tenant-ID") String tenantId) {
        List<SnippetDTO> snippets = snippetService.getSnippetsByUser(userId, tenantId);
        return ResponseEntity.ok(snippets);
    }
    
    /**
     * Get snippets by user with pagination
     */
    @GetMapping("/user/{userId}/page")
    public ResponseEntity<Page<SnippetDTO>> getSnippetsByUserWithPagination(@PathVariable UUID userId,
                                                                           @RequestHeader("X-Tenant-ID") String tenantId,
                                                                           Pageable pageable) {
        Page<SnippetDTO> snippets = snippetService.getSnippetsByUser(userId, tenantId, pageable);
        return ResponseEntity.ok(snippets);
    }
    
    /**
     * Get snippets by user and tool
     */
    @GetMapping("/user/{userId}/tool/{toolId}")
    public ResponseEntity<List<SnippetDTO>> getSnippetsByUserAndTool(@PathVariable UUID userId,
                                                                    @PathVariable String toolId,
                                                                    @RequestHeader("X-Tenant-ID") String tenantId) {
        List<SnippetDTO> snippets = snippetService.getSnippetsByUserAndTool(userId, toolId, tenantId);
        return ResponseEntity.ok(snippets);
    }
    
    /**
     * Get snippets by user and tool with pagination
     */
    @GetMapping("/user/{userId}/tool/{toolId}/page")
    public ResponseEntity<Page<SnippetDTO>> getSnippetsByUserAndToolWithPagination(@PathVariable UUID userId,
                                                                                  @PathVariable String toolId,
                                                                                  @RequestHeader("X-Tenant-ID") String tenantId,
                                                                                  Pageable pageable) {
        Page<SnippetDTO> snippets = snippetService.getSnippetsByUserAndTool(userId, toolId, tenantId, pageable);
        return ResponseEntity.ok(snippets);
    }
    
    /**
     * Get public snippets
     */
    @GetMapping("/public")
    public ResponseEntity<List<SnippetDTO>> getPublicSnippets(@RequestHeader("X-Tenant-ID") String tenantId) {
        List<SnippetDTO> snippets = snippetService.getPublicSnippets(tenantId);
        return ResponseEntity.ok(snippets);
    }
    
    /**
     * Get public snippets with pagination
     */
    @GetMapping("/public/page")
    public ResponseEntity<Page<SnippetDTO>> getPublicSnippetsWithPagination(@RequestHeader("X-Tenant-ID") String tenantId,
                                                                           Pageable pageable) {
        Page<SnippetDTO> snippets = snippetService.getPublicSnippets(tenantId, pageable);
        return ResponseEntity.ok(snippets);
    }
    
    /**
     * Get snippets by tool
     */
    @GetMapping("/tool/{toolId}")
    public ResponseEntity<List<SnippetDTO>> getSnippetsByTool(@PathVariable String toolId,
                                                             @RequestHeader("X-Tenant-ID") String tenantId) {
        List<SnippetDTO> snippets = snippetService.getSnippetsByTool(toolId, tenantId);
        return ResponseEntity.ok(snippets);
    }
    
    /**
     * Get snippets by tool with pagination
     */
    @GetMapping("/tool/{toolId}/page")
    public ResponseEntity<Page<SnippetDTO>> getSnippetsByToolWithPagination(@PathVariable String toolId,
                                                                           @RequestHeader("X-Tenant-ID") String tenantId,
                                                                           Pageable pageable) {
        Page<SnippetDTO> snippets = snippetService.getSnippetsByTool(toolId, tenantId, pageable);
        return ResponseEntity.ok(snippets);
    }
    
    /**
     * Get recent snippets by user
     */
    @GetMapping("/user/{userId}/recent")
    public ResponseEntity<List<SnippetDTO>> getRecentSnippetsByUser(@PathVariable UUID userId,
                                                                   @RequestHeader("X-Tenant-ID") String tenantId,
                                                                   @RequestParam(defaultValue = "7") int days) {
        List<SnippetDTO> snippets = snippetService.getRecentSnippetsByUser(userId, tenantId, days);
        return ResponseEntity.ok(snippets);
    }
    
    /**
     * Get top snippets by user (by usage count)
     */
    @GetMapping("/user/{userId}/top")
    public ResponseEntity<List<SnippetDTO>> getTopSnippetsByUser(@PathVariable UUID userId,
                                                                @RequestHeader("X-Tenant-ID") String tenantId) {
        List<SnippetDTO> snippets = snippetService.getTopSnippetsByUser(userId, tenantId);
        return ResponseEntity.ok(snippets);
    }
    
    /**
     * Update snippet
     */
    @PutMapping("/{id}")
    public ResponseEntity<SnippetDTO> updateSnippet(@PathVariable UUID id,
                                                   @RequestBody CreateSnippetRequest request,
                                                   @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<SnippetDTO> updatedSnippet = snippetService.updateSnippet(id, request, tenantId);
        return updatedSnippet.map(ResponseEntity::ok)
                            .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Delete snippet
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSnippet(@PathVariable UUID id,
                                             @RequestHeader("X-Tenant-ID") String tenantId) {
        boolean deleted = snippetService.deleteSnippet(id, tenantId);
        return deleted ? ResponseEntity.noContent().build() 
                      : ResponseEntity.notFound().build();
    }
    
    /**
     * Delete snippets by user
     */
    @DeleteMapping("/user/{userId}")
    public ResponseEntity<Void> deleteSnippetsByUser(@PathVariable UUID userId,
                                                    @RequestHeader("X-Tenant-ID") String tenantId) {
        snippetService.deleteSnippetsByUser(userId, tenantId);
        return ResponseEntity.noContent().build();
    }
    
    /**
     * Delete snippets by tool
     */
    @DeleteMapping("/tool/{toolId}")
    public ResponseEntity<Void> deleteSnippetsByTool(@PathVariable String toolId,
                                                     @RequestHeader("X-Tenant-ID") String tenantId) {
        snippetService.deleteSnippetsByTool(toolId, tenantId);
        return ResponseEntity.noContent().build();
    }
    
    /**
     * Update last used time and increment usage count
     */
    @PostMapping("/{id}/last-used")
    public ResponseEntity<SnippetDTO> updateLastUsed(@PathVariable UUID id,
                                                    @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<SnippetDTO> updatedSnippet = snippetService.updateLastUsed(id, tenantId);
        return updatedSnippet.map(ResponseEntity::ok)
                            .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Search snippets by name for a user
     */
    @GetMapping("/user/{userId}/search/name")
    public ResponseEntity<List<SnippetDTO>> searchSnippetsByName(@PathVariable UUID userId,
                                                                @RequestHeader("X-Tenant-ID") String tenantId,
                                                                @RequestParam String name) {
        List<SnippetDTO> snippets = snippetService.searchSnippetsByName(userId, tenantId, name);
        return ResponseEntity.ok(snippets);
    }
    
    /**
     * Search snippets by content for a user
     */
    @GetMapping("/user/{userId}/search/content")
    public ResponseEntity<List<SnippetDTO>> searchSnippetsByContent(@PathVariable UUID userId,
                                                                   @RequestHeader("X-Tenant-ID") String tenantId,
                                                                   @RequestParam String content) {
        List<SnippetDTO> snippets = snippetService.searchSnippetsByContent(userId, tenantId, content);
        return ResponseEntity.ok(snippets);
    }
    
    /**
     * Search snippets by tags for a user
     */
    @GetMapping("/user/{userId}/search/tags")
    public ResponseEntity<List<SnippetDTO>> searchSnippetsByTags(@PathVariable UUID userId,
                                                                @RequestHeader("X-Tenant-ID") String tenantId,
                                                                @RequestParam String tag) {
        List<SnippetDTO> snippets = snippetService.searchSnippetsByTags(userId, tenantId, tag);
        return ResponseEntity.ok(snippets);
    }
    
    /**
     * Get snippets by content type for a user
     */
    @GetMapping("/user/{userId}/content-type/{contentType}")
    public ResponseEntity<List<SnippetDTO>> getSnippetsByContentType(@PathVariable UUID userId,
                                                                    @PathVariable String contentType,
                                                                    @RequestHeader("X-Tenant-ID") String tenantId) {
        List<SnippetDTO> snippets = snippetService.getSnippetsByContentType(userId, tenantId, contentType);
        return ResponseEntity.ok(snippets);
    }
    
    /**
     * Get snippets by tenant
     */
    @GetMapping("/tenant")
    public ResponseEntity<List<SnippetDTO>> getSnippetsByTenant(@RequestHeader("X-Tenant-ID") String tenantId) {
        List<SnippetDTO> snippets = snippetService.getSnippetsByTenant(tenantId);
        return ResponseEntity.ok(snippets);
    }
    
    /**
     * Get snippets by tenant with pagination
     */
    @GetMapping("/tenant/page")
    public ResponseEntity<Page<SnippetDTO>> getSnippetsByTenantWithPagination(@RequestHeader("X-Tenant-ID") String tenantId,
                                                                             Pageable pageable) {
        Page<SnippetDTO> snippets = snippetService.getSnippetsByTenant(tenantId, pageable);
        return ResponseEntity.ok(snippets);
    }
    
    /**
     * Count snippets by user
     */
    @GetMapping("/user/{userId}/count")
    public ResponseEntity<Long> countSnippetsByUser(@PathVariable UUID userId,
                                                   @RequestHeader("X-Tenant-ID") String tenantId) {
        long count = snippetService.countSnippetsByUser(userId, tenantId);
        return ResponseEntity.ok(count);
    }
    
    /**
     * Count public snippets
     */
    @GetMapping("/public/count")
    public ResponseEntity<Long> countPublicSnippets(@RequestHeader("X-Tenant-ID") String tenantId) {
        long count = snippetService.countPublicSnippets(tenantId);
        return ResponseEntity.ok(count);
    }
    
    /**
     * Count snippets by tool
     */
    @GetMapping("/tool/{toolId}/count")
    public ResponseEntity<Long> countSnippetsByTool(@PathVariable String toolId,
                                                   @RequestHeader("X-Tenant-ID") String tenantId) {
        long count = snippetService.countSnippetsByTool(toolId, tenantId);
        return ResponseEntity.ok(count);
    }
    
    /**
     * Add tag to snippet
     */
    @PostMapping("/{id}/tags/{tag}")
    public ResponseEntity<SnippetDTO> addTagToSnippet(@PathVariable UUID id,
                                                     @PathVariable String tag,
                                                     @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<SnippetDTO> updatedSnippet = snippetService.addTagToSnippet(id, tag, tenantId);
        return updatedSnippet.map(ResponseEntity::ok)
                            .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Remove tag from snippet
     */
    @DeleteMapping("/{id}/tags/{tag}")
    public ResponseEntity<SnippetDTO> removeTagFromSnippet(@PathVariable UUID id,
                                                          @PathVariable String tag,
                                                          @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<SnippetDTO> updatedSnippet = snippetService.removeTagFromSnippet(id, tag, tenantId);
        return updatedSnippet.map(ResponseEntity::ok)
                            .orElse(ResponseEntity.notFound().build());
    }
}