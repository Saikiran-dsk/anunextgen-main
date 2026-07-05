package com.anunextgen.apiclient.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "environments")
public class Environment {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private String name;
    private String tenantId;
    private String userId;
    private boolean isActive;
    private boolean isGlobal;

    @Column(columnDefinition = "TEXT")
    private String variables; // [{key, value, enabled, secret}]

    @CreationTimestamp
    private LocalDateTime createdAt;
}
