package com.anunextgen.anusheets.dto.request;

import com.anunextgen.anusheets.domain.spreadsheet.PermissionRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ShareSpreadsheetRequest(
    @NotBlank(message = "Email is required") @Email(message = "Invalid email format") String email,
    @NotNull(message = "Role is required") PermissionRole role
) {}
