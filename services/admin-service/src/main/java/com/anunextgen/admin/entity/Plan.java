package com.anunextgen.admin.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.math.BigDecimal;

@Entity
@Table(name = "plans")
@Data
@NoArgsConstructor
public class Plan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ElementCollection
    @CollectionTable(name = "plan_features", joinColumns = @JoinColumn(name = "plan_id"))
    @Column(name = "feature")
    private List<String> features;

    @Column(nullable = false)
    private Boolean active = true;

    @Column
    private Integer maxUsers;

    @Column(nullable = false)
    private String billingCycle;

    public Plan(String name, BigDecimal price, String description, List<String> features, String billingCycle) {
        this.name = name;
        this.price = price;
        this.description = description;
        this.features = features;
        this.billingCycle = billingCycle;
    }
}