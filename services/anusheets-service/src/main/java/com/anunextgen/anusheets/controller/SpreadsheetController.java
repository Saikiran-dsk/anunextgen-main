package com.anunextgen.anusheets.controller;

import com.anunextgen.anusheets.dto.request.CreateSpreadsheetRequest;
import com.anunextgen.anusheets.dto.request.UpdateSpreadsheetRequest;
import com.anunextgen.anusheets.dto.response.ApiResponse;
import com.anunextgen.anusheets.dto.response.SpreadsheetListResponse;
import com.anunextgen.anusheets.dto.response.SpreadsheetResponse;
import com.anunextgen.anusheets.mapper.SpreadsheetMapper;
import com.anunextgen.anusheets.security.KeycloakPrincipal;
import com.anunextgen.anusheets.security.TenantContext;
import com.anunextgen.anusheets.service.SpreadsheetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/sheets")
@RequiredArgsConstructor
public class SpreadsheetController {

    private final SpreadsheetService spreadsheetService;
    private final SpreadsheetMapper spreadsheetMapper;

    @PostMapping
    public ResponseEntity<ApiResponse<SpreadsheetResponse>> create(
            @Valid @RequestBody CreateSpreadsheetRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        
        KeycloakPrincipal principal = KeycloakPrincipal.from(jwt);
        var spreadsheet = spreadsheetService.createSpreadsheet(
                request, principal.userId(), principal.email(), TenantContext.getCurrentTenant());
        
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Spreadsheet created successfully", spreadsheetMapper.toResponse(spreadsheet)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<SpreadsheetListResponse>>> list(
            Pageable pageable,
            @AuthenticationPrincipal Jwt jwt) {
        
        KeycloakPrincipal principal = KeycloakPrincipal.from(jwt);
        var page = spreadsheetService.listSpreadsheets(
                principal.userId(), TenantContext.getCurrentTenant(), pageable);
        
        return ResponseEntity.ok(ApiResponse.ok(page.map(spreadsheetMapper::toListResponse)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("@spreadsheetAccessGuard.canRead(#id)")
    public ResponseEntity<ApiResponse<SpreadsheetResponse>> get(@PathVariable UUID id) {
        var spreadsheet = spreadsheetService.getSpreadsheet(id, TenantContext.getCurrentTenant());
        return ResponseEntity.ok(ApiResponse.ok(spreadsheetMapper.toResponse(spreadsheet)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("@spreadsheetAccessGuard.canWrite(#id)")
    public ResponseEntity<ApiResponse<SpreadsheetResponse>> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateSpreadsheetRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        
        KeycloakPrincipal principal = KeycloakPrincipal.from(jwt);
        var spreadsheet = spreadsheetService.updateSpreadsheet(
                id, request, principal.userId(), TenantContext.getCurrentTenant());
        
        return ResponseEntity.ok(ApiResponse.ok("Spreadsheet updated successfully", spreadsheetMapper.toResponse(spreadsheet)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("@spreadsheetAccessGuard.canWrite(#id)")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        spreadsheetService.deleteSpreadsheet(id, TenantContext.getCurrentTenant());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/duplicate")
    @PreAuthorize("@spreadsheetAccessGuard.canRead(#id)")
    public ResponseEntity<ApiResponse<SpreadsheetResponse>> duplicate(
            @PathVariable UUID id,
            @AuthenticationPrincipal Jwt jwt) {
        
        KeycloakPrincipal principal = KeycloakPrincipal.from(jwt);
        var spreadsheet = spreadsheetService.duplicateSpreadsheet(
                id, principal.userId(), principal.email(), TenantContext.getCurrentTenant());
        
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Spreadsheet duplicated successfully", spreadsheetMapper.toResponse(spreadsheet)));
    }
}
