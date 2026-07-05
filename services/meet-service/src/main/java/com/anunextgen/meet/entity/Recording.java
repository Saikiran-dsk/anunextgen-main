package com.anunextgen.meet.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "meet_recordings")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Recording {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long meetingId;
    private String storageKey;
    private Long size;
    private Long duration;
    
    @Enumerated(EnumType.STRING)
    private OwnerType ownerType;
    
    private String ownerId;

    @CreationTimestamp
    private LocalDateTime createdAt;

    public enum OwnerType {
        DRIVE, SHAREPOINT
    }
}
