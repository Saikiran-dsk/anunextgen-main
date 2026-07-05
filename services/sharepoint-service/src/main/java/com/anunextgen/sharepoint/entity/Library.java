package com.anunextgen.sharepoint.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "sp_libraries")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Library {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long workspaceId;
    private String name;
}
