package com.anuverse.platform.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class AuditLogDTO {
    private UUID id;
    private UUID userId;
    private UUID tenantId;
    private String action;
    private String metadata;
    private LocalDateTime timestamp;
}