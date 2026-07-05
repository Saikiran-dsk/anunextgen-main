package com.anunextgen.anusheets.security;

import com.anunextgen.anusheets.domain.spreadsheet.PermissionRole;
import com.anunextgen.anusheets.domain.spreadsheet.Spreadsheet;
import com.anunextgen.anusheets.repository.SpreadsheetRepository;
import com.anunextgen.anusheets.service.PermissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.UUID;

@Component("spreadsheetAccessGuard")
@RequiredArgsConstructor
public class SpreadsheetAccessGuard {

    private final SpreadsheetRepository spreadsheetRepository;
    private final PermissionService permissionService;

    public boolean canRead(UUID spreadsheetId) {
        String tenantId = TenantContext.getCurrentTenant();
        Spreadsheet spreadsheet = spreadsheetRepository.findByIdAndTenantIdAndIsDeletedFalse(spreadsheetId, tenantId)
                .orElse(null);

        if (spreadsheet == null) return false;
        if (spreadsheet.isPublic()) return true;

        KeycloakPrincipal principal = getPrincipal();
        return permissionService.hasRole(spreadsheetId, principal.userId(), principal.email(), tenantId,
                List.of(PermissionRole.OWNER, PermissionRole.EDITOR, PermissionRole.COMMENTER, PermissionRole.VIEWER));
    }

    public boolean canWrite(UUID spreadsheetId) {
        String tenantId = TenantContext.getCurrentTenant();
        KeycloakPrincipal principal = getPrincipal();
        return permissionService.hasRole(spreadsheetId, principal.userId(), principal.email(), tenantId,
                List.of(PermissionRole.OWNER, PermissionRole.EDITOR));
    }

    public boolean canShare(UUID spreadsheetId) {
        String tenantId = TenantContext.getCurrentTenant();
        KeycloakPrincipal principal = getPrincipal();
        return permissionService.hasRole(spreadsheetId, principal.userId(), principal.email(), tenantId,
                List.of(PermissionRole.OWNER));
    }

    private KeycloakPrincipal getPrincipal() {
        Jwt jwt = (Jwt) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return KeycloakPrincipal.from(jwt);
    }
}
