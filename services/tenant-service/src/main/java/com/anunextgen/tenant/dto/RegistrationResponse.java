package com.anunextgen.tenant.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class RegistrationResponse {
    private boolean success;
    private String message;
    private String orgSlug;
    private String loginEmail;
    private String workspaceEmailTemp;
}
