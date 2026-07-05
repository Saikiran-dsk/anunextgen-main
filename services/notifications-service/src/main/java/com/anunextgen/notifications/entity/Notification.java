package com.anunextgen.notifications.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "notifications")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String userId;
    private String type; // CHAT, MEETING, SYSTEM, etc.
    private String title;
    private String message;
    private String referenceId;
    private boolean isRead;

    @CreationTimestamp
    private LocalDateTime createdAt;
}
