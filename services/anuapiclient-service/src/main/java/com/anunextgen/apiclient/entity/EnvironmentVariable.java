package com.anunextgen.apiclient.entity;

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

    private Long environmentId;
    private String key;
    private String value;
}
