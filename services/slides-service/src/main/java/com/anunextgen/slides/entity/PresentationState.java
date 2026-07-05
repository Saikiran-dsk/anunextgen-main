package com.anunextgen.slides.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "presentation_states")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PresentationState {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long presentationId;

    @Lob
    private byte[] yjsState;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
