package com.anunextgen.anusheets.controller;

import com.anunextgen.anusheets.dto.response.ApiResponse;
import com.anunextgen.anusheets.dto.response.SpreadsheetResponse;
import com.anunextgen.anusheets.mapper.SpreadsheetMapper;
import com.anunextgen.anusheets.security.KeycloakPrincipal;
import com.anunextgen.anusheets.security.TenantContext;
import com.anunextgen.anusheets.service.ImportService;
import com.anunextgen.anusheets.service.SpreadsheetService;
import com.anunextgen.anusheets.dto.request.CreateSpreadsheetRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/v1/sheets/import")
@RequiredArgsConstructor
public class ImportController {

    private final ImportService importService;
    private final SpreadsheetService spreadsheetService;
    private final SpreadsheetMapper spreadsheetMapper;

    @PostMapping("/xlsx")
    public ResponseEntity<ApiResponse<SpreadsheetResponse>> importXlsx(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal Jwt jwt) throws IOException {
        
        String univerData = importService.fromXlsx(file);
        String title = file.getOriginalFilename();
        if (title != null && title.endsWith(".xlsx")) {
            title = title.substring(0, title.length() - 5);
        } else {
            title = "Imported Spreadsheet";
        }

        KeycloakPrincipal principal = KeycloakPrincipal.from(jwt);
        var spreadsheet = spreadsheetService.createSpreadsheet(
                new CreateSpreadsheetRequest(title, null), 
                principal.userId(), principal.email(), TenantContext.getCurrentTenant());
        
        // Update with parsed data
        var request = new com.anunextgen.anusheets.dto.request.UpdateSpreadsheetRequest(
                null, univerData, null, null);
        var updated = spreadsheetService.updateSpreadsheet(
                spreadsheet.getId(), request, principal.userId(), TenantContext.getCurrentTenant());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("File imported successfully", spreadsheetMapper.toResponse(updated)));
    }
}
