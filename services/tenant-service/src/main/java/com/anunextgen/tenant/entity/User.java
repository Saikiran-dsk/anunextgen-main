package com.anunextgen.tenant.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "users")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(unique = true)
    private String keycloakId;

    @Column(unique = true, nullable = false)
    private String loginEmail;

    private String firstName;
    private String lastName;
    private String displayName;
    private String avatarUrl;

    @Column(nullable = false)
    private String role; // TENANT_OWNER, TENANT_ADMIN, USER

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "org_id")
    private Organisation organisation;

    @Builder.Default
    private String status = "PENDING"; // PENDING, ACTIVE, SUSPENDED, DELETED

    private String workspaceEmail;
    private String workspaceEmailTemp;

    @Builder.Default
    private Boolean emailVerified = false;

    @Builder.Default
    private Boolean onboardingComplete = false;

    private String tempPassword;
    private LocalDateTime tempPasswordExpiresAt;
    
    private LocalDateTime lastLoginAt;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
