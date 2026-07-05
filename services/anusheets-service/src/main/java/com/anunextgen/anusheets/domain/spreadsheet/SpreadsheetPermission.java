package com.anunextgen.anusheets.domain.spreadsheet;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "spreadsheet_permissions", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"spreadsheet_id", "email"})
})
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SpreadsheetPermission {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "spreadsheet_id", nullable = false)
    private UUID spreadsheetId;

    @Column(name = "tenant_id", nullable = false)
    private String tenantId;

    @Column(name = "user_id")
    private String userId;

    @Column(nullable = false)
    private String email;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PermissionRole role;     // OWNER, EDITOR, COMMENTER, VIEWER

    @Column(name = "invited_at")
    private Instant invitedAt;

    @Column(name = "accepted_at")
    private Instant acceptedAt;
}
