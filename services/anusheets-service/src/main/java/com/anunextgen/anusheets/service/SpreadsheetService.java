package com.anunextgen.anusheets.service;

import com.anunextgen.anusheets.domain.spreadsheet.Spreadsheet;
import com.anunextgen.anusheets.domain.spreadsheet.SpreadsheetStatus;
import com.anunextgen.anusheets.dto.request.CreateSpreadsheetRequest;
import com.anunextgen.anusheets.dto.request.UpdateSpreadsheetRequest;
import com.anunextgen.anusheets.exception.SpreadsheetNotFoundException;
import com.anunextgen.anusheets.repository.SpreadsheetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SpreadsheetService {

    private final SpreadsheetRepository spreadsheetRepository;
    private final PermissionService permissionService;
    private final SpreadsheetVersionService versionService;
    private final StringRedisTemplate redisTemplate;

    private static final String DEFAULT_UNIVER_DATA = """
        {
          "id": "%s",
          "sheetOrder": ["sheet1"],
          "sheets": {
            "sheet1": {
              "id": "sheet1",
              "name": "Sheet1",
              "cellData": {},
              "rowCount": 1000,
              "columnCount": 26
            }
          }
        }
        """;

    @Transactional
    public Spreadsheet createSpreadsheet(CreateSpreadsheetRequest request, String userId, String email, String tenantId) {
        UUID id = UUID.randomUUID();
        Spreadsheet spreadsheet = Spreadsheet.builder()
                .id(id)
                .tenantId(tenantId)
                .title(request.title())
                .folderId(request.folderId())
                .univerData(String.format(DEFAULT_UNIVER_DATA, id))
                .status(SpreadsheetStatus.DRAFT)
                .createdBy(userId)
                .updatedBy(userId)
                .sheetCount(1)
                .isPublic(false)
                .isDeleted(false)
                .build();

        Spreadsheet saved = spreadsheetRepository.save(spreadsheet);
        permissionService.createDefaultOwnerPermission(saved.getId(), userId, email, tenantId);
        return saved;
    }

    @Transactional(readOnly = true)
    public Spreadsheet getSpreadsheet(UUID id, String tenantId) {
        return spreadsheetRepository.findByIdAndTenantIdAndIsDeletedFalse(id, tenantId)
                .orElseThrow(() -> new SpreadsheetNotFoundException("Spreadsheet not found"));
    }

    @Transactional(readOnly = true)
    public Page<Spreadsheet> listSpreadsheets(String userId, String tenantId, Pageable pageable) {
        return spreadsheetRepository.findAllForUser(tenantId, userId, pageable);
    }

    @Transactional
    public Spreadsheet updateSpreadsheet(UUID id, UpdateSpreadsheetRequest request, String userId, String tenantId) {
        Spreadsheet spreadsheet = getSpreadsheet(id, tenantId);

        if (request.title() != null) spreadsheet.setTitle(request.title());
        if (request.status() != null) spreadsheet.setStatus(request.status());
        if (request.sheetCount() != null) spreadsheet.setSheetCount(request.sheetCount());
        
        if (request.univerData() != null) {
            spreadsheet.setUniverData(request.univerData());
            incrementSaveCountAndSnapshot(spreadsheet);
        }

        spreadsheet.setUpdatedBy(userId);
        return spreadsheetRepository.save(spreadsheet);
    }

    @Transactional
    public void deleteSpreadsheet(UUID id, String tenantId) {
        Spreadsheet spreadsheet = getSpreadsheet(id, tenantId);
        spreadsheet.setDeleted(true);
        spreadsheetRepository.save(spreadsheet);
    }

    private void incrementSaveCountAndSnapshot(Spreadsheet spreadsheet) {
        String key = "sheets:doc:" + spreadsheet.getId() + ":savecount";
        Long count = redisTemplate.opsForValue().increment(key);
        if (count != null && count % 10 == 0) {
            versionService.autoSnapshot(spreadsheet);
        }
    }

    @Transactional
    public Spreadsheet duplicateSpreadsheet(UUID id, String userId, String email, String tenantId) {
        Spreadsheet original = getSpreadsheet(id, tenantId);
        UUID newId = UUID.randomUUID();
        
        Spreadsheet duplicate = Spreadsheet.builder()
                .id(newId)
                .tenantId(tenantId)
                .title("(Copy) " + original.getTitle())
                .univerData(original.getUniverData())
                .status(SpreadsheetStatus.DRAFT)
                .createdBy(userId)
                .updatedBy(userId)
                .folderId(original.getFolderId())
                .sheetCount(original.getSheetCount())
                .isPublic(false)
                .isDeleted(false)
                .build();

        Spreadsheet saved = spreadsheetRepository.save(duplicate);
        permissionService.createDefaultOwnerPermission(saved.getId(), userId, email, tenantId);
        return saved;
    }
}
