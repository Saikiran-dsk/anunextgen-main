package com.anunextgen.apiclient.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "request_history")
public class RequestHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private String tenantId;
    private String userId;
    private String method;
    private String url;
    private int responseStatus;
    private long responseTimeMs;
    private long responseSizeBytes;

    @JdbcTypeCode(SqlTypes.JSON)
    private String requestSnapshot;  // full request at time of call

    @JdbcTypeCode(SqlTypes.JSON)
    private String responseSnapshot; // full response

    @CreationTimestamp
    private LocalDateTime executedAt;
}
