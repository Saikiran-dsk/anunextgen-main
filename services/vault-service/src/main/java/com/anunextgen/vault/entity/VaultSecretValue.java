package com.anunextgen.vault.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "vault_secret_values")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VaultSecretValue {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "secret_id", nullable = false)
    private VaultSecret secret;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "column_id", nullable = false)
    private VaultCategoryColumn column;

    @Column(name = "encrypted_value", length = 2000)
    private String encryptedValue;
    
    @Column(name = "plain_value", length = 2000)
    private String plainValue; // For non-sensitive fields
}
