package com.anunextgen.mail.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "mail_users")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MailUser {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String tenantId;
    private Long domainId;
    private String email;
    private String displayName;

    @CreationTimestamp
    private LocalDateTime createdAt;
}
