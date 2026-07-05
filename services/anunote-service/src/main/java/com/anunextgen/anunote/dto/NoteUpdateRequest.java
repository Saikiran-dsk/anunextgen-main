package com.anunextgen.anunote.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NoteUpdateRequest {
    private String title;
    private String content;
    private Boolean isStarred;
    private Boolean isShared;
    private Boolean isSaved;
}