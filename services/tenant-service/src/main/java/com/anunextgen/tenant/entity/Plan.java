package com.anunextgen.tenant.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "plans")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Plan {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(unique = true, nullable = false)
    private String name;

    private Integer maxAdmins;
    private Integer maxUsers;
    private Integer maxDomains;
    private Integer mailStorageGb;
    private BigDecimal priceMonthly;
    private BigDecimal priceYearly;
    
    @Builder.Default
    private Boolean isTrial = false;
    
    @Builder.Default
    private Integer trialDays = 14;

    @Column(columnDefinition = "jsonb")
    @JdbcTypeCode(SqlTypes.JSON)
    private String features;
}
