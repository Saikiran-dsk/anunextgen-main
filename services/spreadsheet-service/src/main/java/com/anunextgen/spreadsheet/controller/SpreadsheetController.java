package com.anunextgen.spreadsheet.controller;

import com.anunextgen.spreadsheet.dto.SpreadsheetExportDTO;
import com.anunextgen.spreadsheet.entity.Cell;
import com.anunextgen.spreadsheet.entity.Spreadsheet;
import com.anunextgen.spreadsheet.service.SpreadsheetService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/spreadsheets")
@RequiredArgsConstructor
public class SpreadsheetController {

    private final SpreadsheetService spreadsheetService;

    @GetMapping("/{id}/export")
    public SpreadsheetExportDTO export(@PathVariable Long id) {
        return spreadsheetService.exportSpreadsheet(id);
    }

    @GetMapping
    public List<Spreadsheet> list() {
        return spreadsheetService.getAllSpreadsheets();
    }

    @PatchMapping("/{id}/rename")
    public Spreadsheet rename(@PathVariable Long id, @RequestParam String name) {
        return spreadsheetService.renameSpreadsheet(id, name);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        spreadsheetService.deleteSpreadsheet(id);
    }

    @GetMapping("/{id}")
    public Spreadsheet get(@PathVariable Long id) {
        return spreadsheetService.getSpreadsheet(id);
    }

    @GetMapping("/{sheetId}/cells")
    public List<Cell> getCells(@PathVariable Long sheetId) {
        return spreadsheetService.getSheetCells(sheetId);
    }
}
