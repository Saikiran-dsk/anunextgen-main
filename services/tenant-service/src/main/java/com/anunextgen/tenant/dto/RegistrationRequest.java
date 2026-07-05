package com.anunextgen.tenant.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegistrationRequest {
    @NotBlank
    private String firstName;
    
    @NotBlank
    private String lastName;
    
    @NotBlank
    @Email
    private String loginEmail;
    
    @NotBlank
    @Size(min = 8)
    private String password;
    
    @NotBlank
    private String organisationName;
    
    @NotBlank
    @Size(min = 3, max = 20)
    private String subdomain;
    
    @NotBlank
    private String plan; // TRIAL, STARTER, etc.
}
