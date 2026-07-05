package com.anunextgen.vault.dto;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SecretResponseDTO {
    private Long id;
    private Long categoryId;
    private List<SecretValueResponseDTO> values;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SecretValueResponseDTO {
        private Long columnId;
        private String columnName;
        private String columnType;
        private String value; // Masked for sensitive fields
    }
}
