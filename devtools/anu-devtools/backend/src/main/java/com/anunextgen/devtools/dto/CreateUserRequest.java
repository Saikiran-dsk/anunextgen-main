package com.anunextgen.devtools.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * Create User Request Data Transfer Object
 * 
 * Represents request data for creating a new user.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class CreateUserRequest {
    
    @NotBlank
    @Email
    @Size(max = 100)
    private String email;
    
    @NotBlank
    @Size(max = 50)
    private String name;
    
    @NotBlank
    private String tenantId;
    
    private List<String> roles;
    
    private List<String> permissions;
    
    private boolean active = true;
    
    // Constructors
    public CreateUserRequest() {}
    
    public CreateUserRequest(String email, String name, String tenantId) {
        this.email = email;
        this.name = name;
        this.tenantId = tenantId;
    }
    
    // Getters and Setters
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getTenantId() {
        return tenantId;
    }
    
    public void setTenantId(String tenantId) {
        this.tenantId = tenantId;
    }
    
    public List<String> getRoles() {
        return roles;
    }
    
    public void setRoles(List<String> roles) {
        this.roles = roles;
    }
    
    public List<String> getPermissions() {
        return permissions;
    }
    
    public void setPermissions(List<String> permissions) {
        this.permissions = permissions;
    }
    
    public boolean isActive() {
        return active;
    }
    
    public void setActive(boolean active) {
        this.active = active;
    }
    
    @Override
    public String toString() {
        return "CreateUserRequest{" +
                "email='" + email + '\'' +
                ", name='" + name + '\'' +
                ", tenantId='" + tenantId + '\'' +
                ", roles=" + roles +
                ", active=" + active +
                '}';
    }
}