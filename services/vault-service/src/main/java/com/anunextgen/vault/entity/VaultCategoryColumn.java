package com.anunextgen.vault.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "vault_category_columns")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VaultCategoryColumn {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private VaultCategory category;

    @Column(name = "column_name", nullable = false)
    private String columnName;

    @Column(name = "column_type", nullable = false)
    private String columnType; // TEXT, PASSWORD, URL, SECRET

    @Column(name = "order_index")
    private Integer orderIndex;
}
