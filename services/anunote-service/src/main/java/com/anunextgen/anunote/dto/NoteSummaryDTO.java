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
public class NoteSummaryDTO {
    private UUID id;
    private String title;
    private String type;
    private String size;
    private OffsetDateTime updatedAt;
    private OffsetDateTime lastOpenedAt;
    private Boolean isStarred;
    private Boolean isShared;
    private Boolean isSaved;
    private String lastEditedBy;

}