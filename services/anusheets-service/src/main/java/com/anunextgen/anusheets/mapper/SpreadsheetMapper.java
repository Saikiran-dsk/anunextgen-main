package com.anunextgen.anusheets.mapper;

import com.anunextgen.anusheets.domain.spreadsheet.Spreadsheet;
import com.anunextgen.anusheets.dto.response.SpreadsheetListResponse;
import com.anunextgen.anusheets.dto.response.SpreadsheetResponse;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface SpreadsheetMapper {
    SpreadsheetResponse toResponse(Spreadsheet spreadsheet);
    SpreadsheetListResponse toListResponse(Spreadsheet spreadsheet);
}
