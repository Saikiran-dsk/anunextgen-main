package com.anunextgen.anunote.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StorageUsageDTO {
    private Long usedBytes;
    private Long totalBytes;
    private Double percentage;
    private String usedFormatted;
    private String totalFormatted;
}
