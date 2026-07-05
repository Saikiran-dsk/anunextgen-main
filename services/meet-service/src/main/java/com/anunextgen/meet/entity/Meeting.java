package com.anunextgen.meet.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "meet_meetings")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Meeting {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String hostId;
    private String title;
    private String workspaceId; // Null for personal meetings
    private LocalDateTime scheduledTime;
    
    @Enumerated(EnumType.STRING)
    private MeetingStatus status;

    @CreationTimestamp
    private LocalDateTime createdAt;

    public enum MeetingStatus {
        SCHEDULED, ACTIVE, ENDED
    }
}
