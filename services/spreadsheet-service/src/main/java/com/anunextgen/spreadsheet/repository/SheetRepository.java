package com.anunextgen.spreadsheet.repository;

import com.anunextgen.spreadsheet.entity.Sheet;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SheetRepository extends JpaRepository<Sheet, Long> {
    List<Sheet> findAllBySpreadsheetId(Long spreadsheetId);
}
