package com.anunextgen.devtools.controller;

import com.anunextgen.devtools.dto.CreateUserRequest;
import com.anunextgen.devtools.dto.UpdateUserRequest;
import com.anunextgen.devtools.dto.UserDTO;
import com.anunextgen.devtools.service.UserService;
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
 * User Controller
 * 
 * REST API endpoints for user management with multi-tenant support.
 */
@RestController
@RequestMapping("/api/v1/users")
@CrossOrigin(origins = "${cors.allowed-origins}")
public class UserController {
    
    private final UserService userService;
    
    @Autowired
    public UserController(UserService userService) {
        this.userService = userService;
    }
    
    /**
     * Create a new user
     */
    @PostMapping
    public ResponseEntity<UserDTO> createUser(@RequestBody CreateUserRequest request,
                                             @RequestHeader("X-Tenant-ID") String tenantId) {
        UserDTO createdUser = userService.createUser(request);
        return new ResponseEntity<>(createdUser, HttpStatus.CREATED);
    }
    
    /**
     * Get user by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<UserDTO> getUserById(@PathVariable UUID id,
                                              @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserDTO> user = userService.getUserById(id, tenantId);
        return user.map(ResponseEntity::ok)
                  .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Get user by email
     */
    @GetMapping("/email/{email}")
    public ResponseEntity<UserDTO> getUserByEmail(@PathVariable String email,
                                                 @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserDTO> user = userService.getUserByEmailAndTenant(email, tenantId);
        return user.map(ResponseEntity::ok)
                  .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update user
     */
    @PutMapping("/{id}")
    public ResponseEntity<UserDTO> updateUser(@PathVariable UUID id,
                                             @RequestBody UpdateUserRequest request,
                                             @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserDTO> updatedUser = userService.updateUser(id, request, tenantId);
        return updatedUser.map(ResponseEntity::ok)
                         .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Delete user (soft delete)
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable UUID id,
                                          @RequestHeader("X-Tenant-ID") String tenantId) {
        boolean deleted = userService.deleteUser(id, tenantId);
        return deleted ? ResponseEntity.noContent().build() 
                      : ResponseEntity.notFound().build();
    }
    
    /**
     * Get all users for a tenant
     */
    @GetMapping
    public ResponseEntity<Page<UserDTO>> getUsers(@RequestHeader("X-Tenant-ID") String tenantId,
                                                 Pageable pageable) {
        Page<UserDTO> users = userService.getUsersByTenant(tenantId, pageable);
        return ResponseEntity.ok(users);
    }
    
    /**
     * Get active users for a tenant
     */
    @GetMapping("/active")
    public ResponseEntity<Page<UserDTO>> getActiveUsers(@RequestHeader("X-Tenant-ID") String tenantId,
                                                       Pageable pageable) {
        Page<UserDTO> users = userService.getActiveUsersByTenant(tenantId, pageable);
        return ResponseEntity.ok(users);
    }
    
    /**
     * Search users by name for a tenant
     */
    @GetMapping("/search")
    public ResponseEntity<List<UserDTO>> searchUsers(@RequestParam String name,
                                                    @RequestHeader("X-Tenant-ID") String tenantId) {
        List<UserDTO> users = userService.searchUsersByName(tenantId, name);
        return ResponseEntity.ok(users);
    }
    
    /**
     * Get users by role for a tenant
     */
    @GetMapping("/role/{role}")
    public ResponseEntity<List<UserDTO>> getUsersByRole(@PathVariable String role,
                                                       @RequestHeader("X-Tenant-ID") String tenantId) {
        List<UserDTO> users = userService.getUsersByRole(tenantId, role);
        return ResponseEntity.ok(users);
    }
    
    /**
     * Get users by permission for a tenant
     */
    @GetMapping("/permission/{permission}")
    public ResponseEntity<List<UserDTO>> getUsersByPermission(@PathVariable String permission,
                                                             @RequestHeader("X-Tenant-ID") String tenantId) {
        List<UserDTO> users = userService.getUsersByPermission(tenantId, permission);
        return ResponseEntity.ok(users);
    }
    
    /**
     * Add role to user
     */
    @PostMapping("/{userId}/roles/{role}")
    public ResponseEntity<UserDTO> addRoleToUser(@PathVariable UUID userId,
                                                @PathVariable String role,
                                                @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserDTO> updatedUser = userService.addRoleToUser(userId, role, tenantId);
        return updatedUser.map(ResponseEntity::ok)
                         .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Remove role from user
     */
    @DeleteMapping("/{userId}/roles/{role}")
    public ResponseEntity<UserDTO> removeRoleFromUser(@PathVariable UUID userId,
                                                     @PathVariable String role,
                                                     @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserDTO> updatedUser = userService.removeRoleFromUser(userId, role, tenantId);
        return updatedUser.map(ResponseEntity::ok)
                         .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Add permission to user
     */
    @PostMapping("/{userId}/permissions/{permission}")
    public ResponseEntity<UserDTO> addPermissionToUser(@PathVariable UUID userId,
                                                      @PathVariable String permission,
                                                      @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserDTO> updatedUser = userService.addPermissionToUser(userId, permission, tenantId);
        return updatedUser.map(ResponseEntity::ok)
                         .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Remove permission from user
     */
    @DeleteMapping("/{userId}/permissions/{permission}")
    public ResponseEntity<UserDTO> removePermissionFromUser(@PathVariable UUID userId,
                                                           @PathVariable String permission,
                                                           @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserDTO> updatedUser = userService.removePermissionFromUser(userId, permission, tenantId);
        return updatedUser.map(ResponseEntity::ok)
                         .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Activate user
     */
    @PostMapping("/{id}/activate")
    public ResponseEntity<UserDTO> activateUser(@PathVariable UUID id,
                                               @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserDTO> updatedUser = userService.activateUser(id, tenantId);
        return updatedUser.map(ResponseEntity::ok)
                         .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Deactivate user
     */
    @PostMapping("/{id}/deactivate")
    public ResponseEntity<UserDTO> deactivateUser(@PathVariable UUID id,
                                                 @RequestHeader("X-Tenant-ID") String tenantId) {
        Optional<UserDTO> updatedUser = userService.deactivateUser(id, tenantId);
        return updatedUser.map(ResponseEntity::ok)
                         .orElse(ResponseEntity.notFound().build());
    }
    
    /**
     * Update last login time
     */
    @PostMapping("/{id}/last-login")
    public ResponseEntity<Void> updateLastLogin(@PathVariable UUID id,
                                               @RequestHeader("X-Tenant-ID") String tenantId) {
        userService.updateLastLogin(id, tenantId);
        return ResponseEntity.ok().build();
    }
    
    /**
     * Get admin users for a tenant
     */
    @GetMapping("/admins")
    public ResponseEntity<List<UserDTO>> getAdminUsers(@RequestHeader("X-Tenant-ID") String tenantId) {
        List<UserDTO> users = userService.getAdminUsersByTenant(tenantId);
        return ResponseEntity.ok(users);
    }
    
    /**
     * Get recent users for a tenant
     */
    @GetMapping("/recent")
    public ResponseEntity<List<UserDTO>> getRecentUsers(@RequestParam(defaultValue = "7") int days,
                                                       @RequestHeader("X-Tenant-ID") String tenantId) {
        List<UserDTO> users = userService.getRecentUsers(tenantId, days);
        return ResponseEntity.ok(users);
    }
    
    /**
     * Get users by creation date range
     */
    @GetMapping("/created")
    public ResponseEntity<List<UserDTO>> getUsersByCreationDateRange(
            @RequestParam java.time.LocalDateTime startDate,
            @RequestParam java.time.LocalDateTime endDate,
            @RequestHeader("X-Tenant-ID") String tenantId) {
        List<UserDTO> users = userService.getUsersByCreationDateRange(tenantId, startDate, endDate);
        return ResponseEntity.ok(users);
    }
    
    /**
     * Get users by last login date range
     */
    @GetMapping("/last-login-range")
    public ResponseEntity<List<UserDTO>> getUsersByLastLoginDateRange(
            @RequestParam java.time.LocalDateTime startDate,
            @RequestParam java.time.LocalDateTime endDate,
            @RequestHeader("X-Tenant-ID") String tenantId) {
        List<UserDTO> users = userService.getUsersByLastLoginDateRange(tenantId, startDate, endDate);
        return ResponseEntity.ok(users);
    }
}