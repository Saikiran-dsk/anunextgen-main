package com.anunextgen.tenant.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "platform_tenants")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Tenant {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false, unique = true)
    private String subdomain;

    @Column(nullable = false)
    private String plan; // FREE, PRO, ENTERPRISE

    @Column(nullable = false)
    private String status; // ACTIVE, SUSPENDED, TRIAL

    @Column
    private String companySize;

    @Column
    private String industry;

    @Column
    private String phone;

    @Column
    private String address;

    @Column
    private String city;

    @Column
    private String country;

    @Column
    private String website;

    @CreationTimestamp
    private LocalDateTime createdAt;
}
