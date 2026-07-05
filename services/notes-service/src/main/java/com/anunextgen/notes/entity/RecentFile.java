package com.anunextgen.notes.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "notes_recent_files")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecentFile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String userId;
    private Long fileId;

    @UpdateTimestamp
    private LocalDateTime lastOpenedAt;
}
