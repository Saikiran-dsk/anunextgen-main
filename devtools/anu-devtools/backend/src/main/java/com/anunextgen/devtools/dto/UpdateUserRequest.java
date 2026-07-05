package com.anunextgen.devtools.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * Update User Request Data Transfer Object
 * 
 * Represents request data for updating an existing user.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class UpdateUserRequest {
    
    @Email
    @Size(max = 100)
    private String email;
    
    @Size(max = 50)
    private String name;
    
    private List<String> roles;
    
    private List<String> permissions;
    
    private boolean active;
    
    // Constructors
    public UpdateUserRequest() {}
    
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
        return "UpdateUserRequest{" +
                "email='" + email + '\'' +
                ", name='" + name + '\'' +
                ", roles=" + roles +
                ", active=" + active +
                '}';
    }
}