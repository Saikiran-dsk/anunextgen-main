package com.anunextgen.anusheets.controller;

import com.anunextgen.anusheets.dto.response.ApiResponse;
import com.anunextgen.anusheets.dto.response.SpreadsheetVersionResponse;
import com.anunextgen.anusheets.mapper.VersionMapper;
import com.anunextgen.anusheets.security.KeycloakPrincipal;
import com.anunextgen.anusheets.security.TenantContext;
import com.anunextgen.anusheets.service.SpreadsheetVersionService;
import com.anunextgen.anusheets.repository.SpreadsheetVersionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/sheets/{id}/versions")
@RequiredArgsConstructor
public class SpreadsheetVersionController {

    private final SpreadsheetVersionService versionService;
    private final SpreadsheetVersionRepository versionRepository;
    private final VersionMapper versionMapper;

    @GetMapping
    @PreAuthorize("@spreadsheetAccessGuard.canRead(#id)")
    public ResponseEntity<ApiResponse<List<SpreadsheetVersionResponse>>> list(@PathVariable UUID id) {
        var versions = versionRepository.findBySpreadsheetIdAndTenantIdOrderByVersionNumberDesc(
                id, TenantContext.getCurrentTenant());
        return ResponseEntity.ok(ApiResponse.ok(versions.stream()
                .map(versionMapper::toResponse)
                .collect(Collectors.toList())));
    }

    @PostMapping
    @PreAuthorize("@spreadsheetAccessGuard.canWrite(#id)")
    public ResponseEntity<ApiResponse<SpreadsheetVersionResponse>> create(
            @PathVariable UUID id,
            @RequestParam(required = false) String label,
            @AuthenticationPrincipal Jwt jwt) {
        
        KeycloakPrincipal principal = KeycloakPrincipal.from(jwt);
        var version = versionService.manualSnapshot(id, principal.userId(), label, TenantContext.getCurrentTenant());
        
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Manual snapshot created", versionMapper.toResponse(version)));
    }
}
