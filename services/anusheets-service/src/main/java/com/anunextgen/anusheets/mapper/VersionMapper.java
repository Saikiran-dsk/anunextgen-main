package com.anunextgen.anusheets.mapper;

import com.anunextgen.anusheets.domain.spreadsheet.SpreadsheetVersion;
import com.anunextgen.anusheets.dto.response.SpreadsheetVersionResponse;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface VersionMapper {
    SpreadsheetVersionResponse toResponse(SpreadsheetVersion version);
}
