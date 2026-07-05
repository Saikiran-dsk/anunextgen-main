package com.anunextgen.devtools.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.NotBlank;

/**
 * Create Favorite Request Data Transfer Object
 * 
 * Represents request data for creating a new favorite.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class CreateFavoriteRequest {
    
    @NotBlank
    private String toolId;
    
    private String name;
    
    // Constructors
    public CreateFavoriteRequest() {}
    
    public CreateFavoriteRequest(String toolId) {
        this.toolId = toolId;
    }
    
    public CreateFavoriteRequest(String toolId, String name) {
        this.toolId = toolId;
        this.name = name;
    }
    
    // Getters and Setters
    public String getToolId() {
        return toolId;
    }
    
    public void setToolId(String toolId) {
        this.toolId = toolId;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    @Override
    public String toString() {
        return "CreateFavoriteRequest{" +
                "toolId='" + toolId + '\'' +
                ", name='" + name + '\'' +
                '}';
    }
}