package com.anunextgen.anunote.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NoteCreateRequest {
    private String title;
    private String type;
    private String content;
    private Boolean isStarred;
    private Boolean isShared;
    private Boolean isSaved;
}