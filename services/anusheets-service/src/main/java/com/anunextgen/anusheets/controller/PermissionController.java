package com.anunextgen.anusheets.controller;

import com.anunextgen.anusheets.domain.spreadsheet.SpreadsheetPermission;
import com.anunextgen.anusheets.dto.request.ShareSpreadsheetRequest;
import com.anunextgen.anusheets.dto.response.ApiResponse;
import com.anunextgen.anusheets.dto.response.PermissionResponse;
import com.anunextgen.anusheets.security.TenantContext;
import com.anunextgen.anusheets.service.PermissionService;
import com.anunextgen.anusheets.repository.SpreadsheetPermissionRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/sheets/{id}/permissions")
@RequiredArgsConstructor
public class PermissionController {

    private final PermissionService permissionService;
    private final SpreadsheetPermissionRepository permissionRepository;

    @GetMapping
    @PreAuthorize("@spreadsheetAccessGuard.canRead(#id)")
    public ResponseEntity<ApiResponse<List<PermissionResponse>>> list(@PathVariable UUID id) {
        var perms = permissionService.getPermissions(id, TenantContext.getCurrentTenant());
        return ResponseEntity.ok(ApiResponse.ok(perms.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList())));
    }

    @PostMapping
    @PreAuthorize("@spreadsheetAccessGuard.canShare(#id)")
    public ResponseEntity<ApiResponse<PermissionResponse>> share(
            @PathVariable UUID id,
            @Valid @RequestBody ShareSpreadsheetRequest request) {
        
        // In a real app, we'd send an email invite here too
        SpreadsheetPermission permission = SpreadsheetPermission.builder()
                .spreadsheetId(id)
                .tenantId(TenantContext.getCurrentTenant())
                .email(request.email())
                .role(request.role())
                .invitedAt(Instant.now())
                .build();
        
        var saved = permissionRepository.save(permission);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Spreadsheet shared with " + request.email(), mapToResponse(saved)));
    }

    private PermissionResponse mapToResponse(SpreadsheetPermission p) {
        return new PermissionResponse(p.getId(), p.getSpreadsheetId(), p.getUserId(), p.getEmail(), p.getRole(), p.getInvitedAt(), p.getAcceptedAt());
    }
}
