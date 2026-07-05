package com.anunextgen.anusheets.repository;

import com.anunextgen.anusheets.domain.spreadsheet.SpreadsheetPermission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SpreadsheetPermissionRepository extends JpaRepository<SpreadsheetPermission, UUID> {
    
    List<SpreadsheetPermission> findBySpreadsheetIdAndTenantId(UUID spreadsheetId, String tenantId);
    
    Optional<SpreadsheetPermission> findBySpreadsheetIdAndEmailAndTenantId(UUID spreadsheetId, String email, String tenantId);
    
    Optional<SpreadsheetPermission> findBySpreadsheetIdAndUserIdAndTenantId(UUID spreadsheetId, String userId, String tenantId);
    
    void deleteBySpreadsheetIdAndEmailAndTenantId(UUID spreadsheetId, String email, String tenantId);
}
