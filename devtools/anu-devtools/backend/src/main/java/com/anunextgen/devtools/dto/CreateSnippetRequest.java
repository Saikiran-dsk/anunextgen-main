package com.anunextgen.devtools.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Create Snippet Request Data Transfer Object
 * 
 * Represents request data for creating a new snippet.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class CreateSnippetRequest {
    
    @NotBlank
    private String toolId;
    
    @NotBlank
    @Size(max = 200)
    private String name;
    
    @Size(max = 500)
    private String description;
    
    @NotBlank
    private String content;
    
    private String contentType;
    
    private boolean isPublic = false;
    
    private String tags;
    
    private String metadata;
    
    // Constructors
    public CreateSnippetRequest() {}
    
    public CreateSnippetRequest(String toolId, String name, String content) {
        this.toolId = toolId;
        this.name = name;
        this.content = content;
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
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
    
    public String getContent() {
        return content;
    }
    
    public void setContent(String content) {
        this.content = content;
    }
    
    public String getContentType() {
        return contentType;
    }
    
    public void setContentType(String contentType) {
        this.contentType = contentType;
    }
    
    public boolean isPublic() {
        return isPublic;
    }
    
    public void setPublic(boolean isPublic) {
        this.isPublic = isPublic;
    }
    
    public String getTags() {
        return tags;
    }
    
    public void setTags(String tags) {
        this.tags = tags;
    }
    
    public String getMetadata() {
        return metadata;
    }
    
    public void setMetadata(String metadata) {
        this.metadata = metadata;
    }
    
    @Override
    public String toString() {
        return "CreateSnippetRequest{" +
                "toolId='" + toolId + '\'' +
                ", name='" + name + '\'' +
                ", contentType='" + contentType + '\'' +
                ", isPublic=" + isPublic +
                '}';
    }
}