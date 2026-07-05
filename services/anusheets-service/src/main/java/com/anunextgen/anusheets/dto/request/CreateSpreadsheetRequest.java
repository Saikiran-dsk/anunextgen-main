package com.anunextgen.anusheets.dto.request;

import jakarta.validation.constraints.NotBlank;
import java.util.UUID;

public record CreateSpreadsheetRequest(
    @NotBlank(message = "Title is required") String title,
    UUID folderId
) {}
