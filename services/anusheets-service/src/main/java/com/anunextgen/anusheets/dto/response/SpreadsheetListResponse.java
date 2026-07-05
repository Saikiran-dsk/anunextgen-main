package com.anunextgen.anusheets.dto.response;

import com.anunextgen.anusheets.domain.spreadsheet.SpreadsheetStatus;
import java.time.Instant;
import java.util.UUID;

public record SpreadsheetListResponse(
    UUID id, 
    String title, 
    SpreadsheetStatus status,
    String createdBy, 
    Instant updatedAt, 
    int sheetCount
) {}
