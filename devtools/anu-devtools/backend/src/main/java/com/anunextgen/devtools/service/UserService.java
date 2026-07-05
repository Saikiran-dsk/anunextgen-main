package com.anunextgen.devtools.service;

import com.anunextgen.devtools.dto.CreateUserRequest;
import com.anunextgen.devtools.dto.UpdateUserRequest;
import com.anunextgen.devtools.dto.UserDTO;
import com.anunextgen.devtools.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * User Service Interface
 * 
 * Defines business operations for user management with multi-tenant support.
 */
public interface UserService {
    
    /**
     * Create a new user
     */
    UserDTO createUser(CreateUserRequest request);
    
    /**
     * Get user by ID
     */
    Optional<UserDTO> getUserById(UUID id, String tenantId);
    
    /**
     * Get user by email and tenant
     */
    Optional<UserDTO> getUserByEmailAndTenant(String email, String tenantId);
    
    /**
     * Update user
     */
    Optional<UserDTO> updateUser(UUID id, UpdateUserRequest request, String tenantId);
    
    /**
     * Delete user (soft delete)
     */
    boolean deleteUser(UUID id, String tenantId);
    
    /**
     * Get all users for a tenant
     */
    Page<UserDTO> getUsersByTenant(String tenantId, Pageable pageable);
    
    /**
     * Get active users for a tenant
     */
    Page<UserDTO> getActiveUsersByTenant(String tenantId, Pageable pageable);
    
    /**
     * Search users by name for a tenant
     */
    List<UserDTO> searchUsersByName(String tenantId, String name);
    
    /**
     * Get users by role for a tenant
     */
    List<UserDTO> getUsersByRole(String tenantId, String role);
    
    /**
     * Get users by permission for a tenant
     */
    List<UserDTO> getUsersByPermission(String tenantId, String permission);
    
    /**
     * Add role to user
     */
    Optional<UserDTO> addRoleToUser(UUID userId, String role, String tenantId);
    
    /**
     * Remove role from user
     */
    Optional<UserDTO> removeRoleFromUser(UUID userId, String role, String tenantId);
    
    /**
     * Add permission to user
     */
    Optional<UserDTO> addPermissionToUser(UUID userId, String permission, String tenantId);
    
    /**
     * Remove permission from user
     */
    Optional<UserDTO> removePermissionFromUser(UUID userId, String permission, String tenantId);
    
    /**
     * Activate user
     */
    Optional<UserDTO> activateUser(UUID id, String tenantId);
    
    /**
     * Deactivate user
     */
    Optional<UserDTO> deactivateUser(UUID id, String tenantId);
    
    /**
     * Update last login time
     */
    void updateLastLogin(UUID id, String tenantId);
    
    /**
     * Check if user exists by email and tenant
     */
    boolean existsByEmailAndTenant(String email, String tenantId);
    
    /**
     * Get user analytics for a tenant
     */
    List<Object[]> getUserAnalyticsByTenant(String tenantId);
    
    /**
     * Get admin users for a tenant
     */
    List<UserDTO> getAdminUsersByTenant(String tenantId);
    
    /**
     * Get recent users for a tenant (active within days)
     */
    List<UserDTO> getRecentUsers(String tenantId, int days);
    
    /**
     * Get users by creation date range for a tenant
     */
    List<UserDTO> getUsersByCreationDateRange(String tenantId, java.time.LocalDateTime startDate, java.time.LocalDateTime endDate);
    
    /**
     * Get users by last login date range for a tenant
     */
    List<UserDTO> getUsersByLastLoginDateRange(String tenantId, java.time.LocalDateTime startDate, java.time.LocalDateTime endDate);
    
    /**
     * Convert entity to DTO
     */
    UserDTO convertToDTO(User user);
    
    /**
     * Convert DTO to entity
     */
    User convertToEntity(UserDTO userDTO);
}