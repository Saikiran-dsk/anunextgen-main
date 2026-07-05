package com.anunextgen.anusheets.domain.spreadsheet;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "spreadsheet_versions")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SpreadsheetVersion {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "spreadsheet_id", nullable = false)
    private UUID spreadsheetId;

    @Column(name = "tenant_id", nullable = false)
    private String tenantId;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String univerData;       // Full snapshot

    @Column(name = "version_number")
    private Integer versionNumber;

    @Column(name = "saved_by")
    private String savedBy;

    private String label;

    @Column(name = "is_auto")
    private boolean isAuto = true;

    @CreatedDate
    @Column(name = "saved_at", updatable = false)
    private Instant savedAt;
}
