package com.anunextgen.spreadsheet.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "cells", indexes = {
    @Index(name = "idx_sheet_row_col", columnList = "sheet_id, row_index, column_index")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Cell {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "sheet_id")
    private Long sheetId;

    @Column(name = "row_index")
    private Integer rowIndex;

    @Column(name = "column_index")
    private Integer columnIndex;

    @Column(columnDefinition = "TEXT")
    private String value;

    @Column(columnDefinition = "TEXT")
    private String formula;

    @Column(name = "updated_at")
    private Instant updatedAt;
}
