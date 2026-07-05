package com.anunextgen.spreadsheet.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SpreadsheetExportDTO {
    private String name;
    private List<SheetExportDTO> sheets;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SheetExportDTO {
        private String name;
        private List<CellExportDTO> cells;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CellExportDTO {
        private int row;
        private int col;
        private String value;
        private String formula;
    }
}
