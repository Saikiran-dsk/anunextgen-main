package com.anunextgen.spreadsheet.dto;

import lombok.Data;
import java.time.Instant;

@Data
public class CellUpdateDTO {
    private Long sheetId;
    private Integer rowIndex;
    private Integer columnIndex;
    private String value;
    private String formula;
    private Instant timestamp;
}
