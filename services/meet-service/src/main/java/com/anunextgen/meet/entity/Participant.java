package com.anunextgen.meet.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "meet_participants")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Participant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long meetingId;
    private String userId;
    
    @Enumerated(EnumType.STRING)
    private ParticipantRole role;

    @CreationTimestamp
    private LocalDateTime joinedAt;

    public enum ParticipantRole {
        HOST, PARTICIPANT
    }
}
