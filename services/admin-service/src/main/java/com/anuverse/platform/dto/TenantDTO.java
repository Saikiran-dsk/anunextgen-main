package com.anuverse.platform.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class TenantDTO {
    private UUID id;
    private String companyName;
    private String workspaceSlug;
    private String domain;
    private String planId;
    private Integer licenseLimit;
    private String status;
    private LocalDateTime trialEndDate;
    private LocalDateTime createdAt;
    private Long activeUsers;
}