package com.anunextgen.apiclient.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "api_requests")
public class ApiRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "collection_id", insertable = false, updatable = false)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private Collection collection;

    @Column(name = "collection_id")
    private UUID collectionId;
    private UUID folderId; // nullable

    private String tenantId;
    private String userId;

    private String name;
    private String method;     // GET, POST, PUT, DELETE...
    private String url;        // may contain {{variables}}

    @JdbcTypeCode(SqlTypes.JSON)
    private String headers;    // JSON array of {key, value, enabled}

    @JdbcTypeCode(SqlTypes.JSON)
    private String params;     // JSON array of {key, value, enabled}

    @JdbcTypeCode(SqlTypes.JSON)
    private String body;       // {type: "json", content: "..."}

    @JdbcTypeCode(SqlTypes.JSON)
    private String auth;       // {type: "bearer", token: "{{token}}"}

    @Column(columnDefinition = "TEXT")
    private String preScript;

    @Column(columnDefinition = "TEXT")
    private String postScript;

    private int sortOrder;
    private String branch;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
