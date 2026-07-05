package com.anunextgen.anusheets.domain.spreadsheet;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "spreadsheets")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Spreadsheet {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 100)
    private String tenantId;

    @Column(nullable = false, length = 500)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String univerData;       // Full Univer IWorkbookData JSON

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SpreadsheetStatus status; // DRAFT, PUBLISHED, ARCHIVED

    @Column(name = "created_by", nullable = false)
    private String createdBy;

    @Column(name = "updated_by")
    private String updatedBy;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private Instant updatedAt;

    @Column(name = "is_deleted")
    private boolean isDeleted = false;

    @Column(name = "folder_id")
    private UUID folderId;

    @Column(name = "is_public")
    private boolean isPublic = false;

    @Column(name = "sheet_count")
    private Integer sheetCount = 1;
}
