package com.anunextgen.spreadsheet.repository;

import com.anunextgen.spreadsheet.entity.Spreadsheet;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SpreadsheetRepository extends JpaRepository<Spreadsheet, Long> {
    List<Spreadsheet> findAllByOwnerId(String ownerId);
}
