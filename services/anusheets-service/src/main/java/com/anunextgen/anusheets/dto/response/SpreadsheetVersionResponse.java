package com.anunextgen.anusheets.dto.response;

import java.time.Instant;
import java.util.UUID;

public record SpreadsheetVersionResponse(
    UUID id, 
    UUID spreadsheetId,
    int versionNumber, 
    String univerData,
    String savedBy, 
    Instant savedAt,
    String label, 
    boolean isAuto
) {}
