package com.anunextgen.api.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "environment_variables")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EnvironmentVariable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "key_name", nullable = false)
    private String key;

    @Column(nullable = false)
    private String value;

    @Column(name = "is_secret")
    private boolean isSecret;

    @ManyToOne
    @JoinColumn(name = "environment_id", nullable = false)
    private Environment environment;
}
