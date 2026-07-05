package com.anunextgen.anusheets.dto.response;

import com.anunextgen.anusheets.domain.spreadsheet.PermissionRole;
import java.time.Instant;
import java.util.UUID;

public record PermissionResponse(
    UUID id, 
    UUID spreadsheetId, 
    String userId, 
    String email, 
    PermissionRole role, 
    Instant invitedAt, 
    Instant acceptedAt
) {}
