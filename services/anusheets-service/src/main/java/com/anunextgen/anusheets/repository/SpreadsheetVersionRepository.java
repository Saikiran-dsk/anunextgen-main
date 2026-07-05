package com.anunextgen.anusheets.repository;

import com.anunextgen.anusheets.domain.spreadsheet.SpreadsheetVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SpreadsheetVersionRepository extends JpaRepository<SpreadsheetVersion, UUID> {
    
    List<SpreadsheetVersion> findBySpreadsheetIdAndTenantIdOrderByVersionNumberDesc(UUID spreadsheetId, String tenantId);
    
    Optional<SpreadsheetVersion> findByIdAndSpreadsheetIdAndTenantId(UUID id, UUID spreadsheetId, String tenantId);
    
    long countBySpreadsheetIdAndTenantIdAndIsAutoTrue(UUID spreadsheetId, String tenantId);
    
    Optional<SpreadsheetVersion> findFirstBySpreadsheetIdAndTenantIdAndIsAutoTrueOrderBySavedAtAsc(UUID spreadsheetId, String tenantId);
}
