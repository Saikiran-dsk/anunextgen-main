package com.anuverse.platform.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
public class InvoiceDTO {
    private UUID id;
    private UUID tenantId;
    private BigDecimal amount;
    private LocalDateTime billingDate;
    private String status;
    private String paymentMethod;
}