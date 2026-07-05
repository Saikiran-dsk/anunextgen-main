package com.anunextgen.anusheets.dto.response;

import com.anunextgen.anusheets.domain.spreadsheet.SpreadsheetStatus;
import java.time.Instant;
import java.util.UUID;

public record SpreadsheetResponse(
    UUID id, 
    String tenantId, 
    String title,
    String univerData,          // full JSON for editor
    SpreadsheetStatus status,
    String createdBy, 
    String updatedBy,
    Instant createdAt, 
    Instant updatedAt,
    UUID folderId, 
    boolean isPublic, 
    int sheetCount
) {}
