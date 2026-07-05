package com.anunextgen.mail.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "mail_domains")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MailDomain {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String tenantId;
    private String domainName;
    private String status; // PENDING, VERIFIED

    @CreationTimestamp
    private LocalDateTime createdAt;
}
