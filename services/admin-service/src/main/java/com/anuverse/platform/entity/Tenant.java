package com.anuverse.platform.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "tenants")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Tenant {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "company_name", nullable = false)
    private String companyName;

    @Column(name = "workspace_slug", nullable = false, unique = true)
    private String workspaceSlug;

    @Column(name = "domain")
    private String domain;

    @Column(name = "plan_id")
    private String planId;

    @Column(name = "license_limit", nullable = false)
    private Integer licenseLimit = 10;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private TenantStatus status = TenantStatus.ACTIVE;

    @Column(name = "trial_end_date")
    private LocalDateTime trialEndDate;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum TenantStatus {
        ACTIVE, SUSPENDED, DELETED, TRIAL
    }
}