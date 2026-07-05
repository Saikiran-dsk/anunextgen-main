package com.anunextgen.vault.dto;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SecretRequestDTO {
    private Long categoryId;
    private List<SecretValueDTO> values;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SecretValueDTO {
        private Long columnId;
        private String value;
    }
}
