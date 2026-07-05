package com.anunextgen.mail.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "mail_messages")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MailMessage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String tenantId;
    private String fromEmail;
    private String toEmail;
    private String subject;
    
    @Column(columnDefinition = "TEXT")
    private String body;

    private String folder; // INBOX, SENT, DRAFTS, TRASH
    private boolean isRead;
    private boolean hasAttachments;

    @CreationTimestamp
    private LocalDateTime receivedAt;
}
