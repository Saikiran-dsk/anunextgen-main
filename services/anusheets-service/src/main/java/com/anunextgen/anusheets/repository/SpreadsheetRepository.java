package com.anunextgen.anusheets.repository;

import com.anunextgen.anusheets.domain.spreadsheet.Spreadsheet;
import com.anunextgen.anusheets.domain.spreadsheet.SpreadsheetStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface SpreadsheetRepository extends JpaRepository<Spreadsheet, UUID> {
    
    Optional<Spreadsheet> findByIdAndTenantIdAndIsDeletedFalse(UUID id, String tenantId);
    
    Page<Spreadsheet> findByTenantIdAndIsDeletedFalse(String tenantId, Pageable pageable);
    
    Page<Spreadsheet> findByTenantIdAndTitleContainingIgnoreCaseAndIsDeletedFalse(
            String tenantId, String title, Pageable pageable);
            
    Page<Spreadsheet> findByTenantIdAndFolderIdAndIsDeletedFalse(
            String tenantId, UUID folderId, Pageable pageable);

    @Query("SELECT s FROM Spreadsheet s WHERE s.tenantId = :tenantId AND s.isDeleted = false " +
           "AND (s.createdBy = :userId OR EXISTS (SELECT p FROM SpreadsheetPermission p WHERE p.spreadsheetId = s.id AND p.userId = :userId))")
    Page<Spreadsheet> findAllForUser(@Param("tenantId") String tenantId, 
                                     @Param("userId") String userId, 
                                     Pageable pageable);
}
