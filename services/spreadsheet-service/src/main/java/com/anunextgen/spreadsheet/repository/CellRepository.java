package com.anunextgen.spreadsheet.repository;

import com.anunextgen.spreadsheet.entity.Cell;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CellRepository extends JpaRepository<Cell, Long> {
    List<Cell> findAllBySheetId(Long sheetId);
    Optional<Cell> findBySheetIdAndRowIndexAndColumnIndex(Long sheetId, Integer rowIndex, Integer columnIndex);
}
