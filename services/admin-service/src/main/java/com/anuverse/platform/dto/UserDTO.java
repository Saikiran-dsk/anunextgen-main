package com.anuverse.platform.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class UserDTO {
    private UUID id;
    private UUID tenantId;
    private String name;
    private String email;
    private String status;
    private LocalDateTime createdAt;
}