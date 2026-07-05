package com.anunextgen.spreadsheet.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "sheets")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Sheet {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "spreadsheet_id")
    private Long spreadsheetId;

    private String name;
}
