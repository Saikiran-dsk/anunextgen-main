package com.anunextgen.calendar.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "event_participants")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EventParticipant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long eventId;
    private String userId;
    private String status; // INVITED, ACCEPTED, DECLINED
}
