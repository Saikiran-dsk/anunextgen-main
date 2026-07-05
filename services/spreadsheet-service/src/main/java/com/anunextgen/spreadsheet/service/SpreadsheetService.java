package com.anunextgen.spreadsheet.service;

import com.anunextgen.spreadsheet.dto.SpreadsheetExportDTO;

import com.anunextgen.spreadsheet.dto.CellUpdateDTO;
import com.anunextgen.spreadsheet.entity.Cell;
import com.anunextgen.spreadsheet.entity.Sheet;
import com.anunextgen.spreadsheet.entity.Spreadsheet;
import com.anunextgen.spreadsheet.repository.CellRepository;
import com.anunextgen.spreadsheet.repository.SheetRepository;
import com.anunextgen.spreadsheet.repository.SpreadsheetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class SpreadsheetService {

    private final SpreadsheetRepository spreadsheetRepository;
    private final SheetRepository sheetRepository;
    private final CellRepository cellRepository;

    // In-memory buffer for LWW updates before scheduled persistence
    private final Map<String, CellUpdateDTO> updateBuffer = new ConcurrentHashMap<>();

    public Spreadsheet createSpreadsheet(String name, String ownerId) {
        Spreadsheet ss = Spreadsheet.builder().name(name).ownerId(ownerId).build();
        ss = spreadsheetRepository.save(ss);
        
        Sheet defaultSheet = Sheet.builder().spreadsheetId(ss.getId()).name("Sheet1").build();
        sheetRepository.save(defaultSheet);
        
        return ss;
    }

    public SpreadsheetExportDTO exportSpreadsheet(Long id) {
        Spreadsheet ss = getSpreadsheet(id);
        List<Sheet> sheets = sheetRepository.findAllBySpreadsheetId(id);
        
        List<SpreadsheetExportDTO.SheetExportDTO> sheetExports = sheets.stream().map(sheet -> {
            List<Cell> cells = cellRepository.findAllBySheetId(sheet.getId());
            List<SpreadsheetExportDTO.CellExportDTO> cellExports = cells.stream()
                    .map(cell -> new SpreadsheetExportDTO.CellExportDTO(cell.getRowIndex(), cell.getColumnIndex(), cell.getValue(), cell.getFormula()))
                    .toList();
            return new SpreadsheetExportDTO.SheetExportDTO(sheet.getName(), cellExports);
        }).toList();

        return new SpreadsheetExportDTO(ss.getName(), sheetExports);
    }

    public List<Spreadsheet> getAllSpreadsheets() {
        return spreadsheetRepository.findAll();
    }

    public Spreadsheet getSpreadsheet(Long id) {
        return spreadsheetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Spreadsheet not found"));
    }

    public List<Cell> getSheetCells(Long sheetId) {
        return cellRepository.findAllBySheetId(sheetId);
    }

    public Spreadsheet renameSpreadsheet(Long id, String newName) {
        Spreadsheet ss = spreadsheetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Spreadsheet not found"));
        ss.setName(newName);
        return spreadsheetRepository.save(ss);
    }

    @Transactional
    public void deleteSpreadsheet(Long id) {
        // Delete sheets and cells first (ideal with Cascade, but manual for safety)
        List<Sheet> sheets = sheetRepository.findAllBySpreadsheetId(id);
        for (Sheet sheet : sheets) {
            cellRepository.deleteAll(cellRepository.findAllBySheetId(sheet.getId()));
        }
        sheetRepository.deleteAll(sheets);
        spreadsheetRepository.deleteById(id);
    }

    public boolean updateCell(CellUpdateDTO update) {
        String key = update.getSheetId() + ":" + update.getRowIndex() + ":" + update.getColumnIndex();
        
        // LWW logic for the buffer
        updateBuffer.compute(key, (k, existing) -> {
            if (existing == null || update.getTimestamp().isAfter(existing.getTimestamp())) {
                return update;
            }
            return existing;
        });

        return true;
    }

    @Transactional
    public void persistBuffer() {
        if (updateBuffer.isEmpty()) return;

        for (Map.Entry<String, CellUpdateDTO> entry : updateBuffer.entrySet()) {
            CellUpdateDTO dto = entry.getValue();
            Cell cell = cellRepository.findBySheetIdAndRowIndexAndColumnIndex(
                    dto.getSheetId(), dto.getRowIndex(), dto.getColumnIndex())
                    .orElse(Cell.builder()
                            .sheetId(dto.getSheetId())
                            .rowIndex(dto.getRowIndex())
                            .columnIndex(dto.getColumnIndex())
                            .build());

            if (cell.getUpdatedAt() == null || dto.getTimestamp().isAfter(cell.getUpdatedAt())) {
                cell.setValue(dto.getValue());
                cell.setFormula(dto.getFormula());
                cell.setUpdatedAt(dto.getTimestamp());
                cellRepository.save(cell);
            }
        }
        updateBuffer.clear();
    }
}
