package com.anunextgen.anusheets.controller;

import com.anunextgen.anusheets.domain.spreadsheet.Spreadsheet;
import com.anunextgen.anusheets.security.TenantContext;
import com.anunextgen.anusheets.service.ExportService;
import com.anunextgen.anusheets.service.SpreadsheetService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/sheets/{id}/export")
@RequiredArgsConstructor
public class ExportController {

    private final SpreadsheetService spreadsheetService;
    private final ExportService exportService;

    @GetMapping("/xlsx")
    @PreAuthorize("@spreadsheetAccessGuard.canRead(#id)")
    public ResponseEntity<byte[]> exportToXlsx(@PathVariable UUID id) throws IOException {
        Spreadsheet spreadsheet = spreadsheetService.getSpreadsheet(id, TenantContext.getCurrentTenant());
        byte[] content = exportService.toXlsx(spreadsheet.getUniverData());

        String filename = URLEncoder.encode(spreadsheet.getTitle(), StandardCharsets.UTF_8).replace("+", "%20") + ".xlsx";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(content);
    }

    @GetMapping("/csv")
    @PreAuthorize("@spreadsheetAccessGuard.canRead(#id)")
    public ResponseEntity<byte[]> exportToCsv(
            @PathVariable UUID id,
            @RequestParam(required = false) String sheetName) throws IOException {
        
        Spreadsheet spreadsheet = spreadsheetService.getSpreadsheet(id, TenantContext.getCurrentTenant());
        byte[] content = exportService.toCsv(spreadsheet.getUniverData(), sheetName);

        String filename = URLEncoder.encode(spreadsheet.getTitle(), StandardCharsets.UTF_8).replace("+", "%20") + ".csv";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.TEXT_PLAIN)
                .body(content);
    }
}
