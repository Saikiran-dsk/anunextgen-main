package com.anunextgen.license.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "licenses")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class License {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(name = "tenant_id", nullable = false)
    private String tenantId;

    @Column(name = "total_seats", nullable = false)
    private int totalSeats;

    @Column(name = "used_seats", nullable = false)
    private int usedSeats;

    @Column(nullable = false)
    private String plan; // STARTER, BUSINESS, ENTERPRISE, TRIAL

    @CreationTimestamp
    private LocalDateTime createdAt;
}
