package com.anunextgen.anunote.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "notes")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Note {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Column(nullable = false)
    private String title;

    private String type;

    @Column(columnDefinition = "TEXT")
    private String content;

    @Column(name = "content_size")
    private Long contentSize;

    @Column(name = "is_starred")
    private Boolean isStarred = false;

    @Column(name = "is_shared")
    private Boolean isShared = false;

    @Column(name = "is_saved")
    private Boolean isSaved = false;

    @Column(name = "is_deleted")
    private Boolean isDeleted = false;

    @Column(name = "shared_by_name")
    private String sharedByName;

    @Column(name = "shared_by_avatar")
    private String sharedByAvatar;

    @Column(name = "access_level")
    private String accessLevel;

    @Column(name = "created_at")
    private OffsetDateTime createdAt;

    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;

    @Column(name = "last_opened_at")
    private OffsetDateTime lastOpenedAt;

    @Column(name = "last_edited_by")
    private String lastEditedBy;

    @PrePersist
    protected void onCreate() {
        createdAt = OffsetDateTime.now();
        updatedAt = OffsetDateTime.now();
        lastOpenedAt = OffsetDateTime.now();
        if (content == null) {
            content = "";
        }
        if (contentSize == null) {
            contentSize = 0L;
        }
        if (isStarred == null) {
            isStarred = false;
        }
        if (isShared == null) {
            isShared = false;
        }
        if (isSaved == null) {
            isSaved = false;
        }
        if (isDeleted == null) {
            isDeleted = false;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = OffsetDateTime.now();
        if (content != null) {
            contentSize = (long) content.getBytes().length;
        }
    }
}