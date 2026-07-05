package com.anunextgen.anusheets.dto.request;

import com.anunextgen.anusheets.domain.spreadsheet.SpreadsheetStatus;

public record UpdateSpreadsheetRequest(
    String title,
    String univerData,          // serialized IWorkbookData JSON
    SpreadsheetStatus status,
    Integer sheetCount
) {}
