package com.anunextgen.anusheets.service;

import com.anunextgen.anusheets.domain.spreadsheet.PermissionRole;
import com.anunextgen.anusheets.domain.spreadsheet.SpreadsheetPermission;
import com.anunextgen.anusheets.repository.SpreadsheetPermissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PermissionService {

    private final SpreadsheetPermissionRepository permissionRepository;

    @Transactional
    public void createDefaultOwnerPermission(UUID spreadsheetId, String userId, String email, String tenantId) {
        SpreadsheetPermission permission = SpreadsheetPermission.builder()
                .spreadsheetId(spreadsheetId)
                .tenantId(tenantId)
                .userId(userId)
                .email(email)
                .role(PermissionRole.OWNER)
                .invitedAt(Instant.now())
                .acceptedAt(Instant.now())
                .build();
        permissionRepository.save(permission);
    }

    public List<SpreadsheetPermission> getPermissions(UUID spreadsheetId, String tenantId) {
        return permissionRepository.findBySpreadsheetIdAndTenantId(spreadsheetId, tenantId);
    }

    public boolean hasRole(UUID spreadsheetId, String userId, String email, String tenantId, List<PermissionRole> roles) {
        return permissionRepository.findBySpreadsheetIdAndUserIdAndTenantId(spreadsheetId, userId, tenantId)
                .map(p -> roles.contains(p.getRole()))
                .orElseGet(() -> permissionRepository.findBySpreadsheetIdAndEmailAndTenantId(spreadsheetId, email, tenantId)
                        .map(p -> roles.contains(p.getRole()))
                        .orElse(false));
    }
}
