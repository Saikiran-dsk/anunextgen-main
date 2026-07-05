package com.anunextgen.anunote.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NoteDetailDTO {
    private UUID id;
    private String title;
    private String type;
    private String content;
    private String size;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
    private Boolean isStarred;
    private Boolean isShared;
    private Boolean isSaved;
    private SharedByDTO sharedBy;
    private String accessLevel;
    private String lastEditedBy;

}