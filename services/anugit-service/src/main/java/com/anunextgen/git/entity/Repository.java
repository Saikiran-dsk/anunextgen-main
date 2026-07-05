package com.anunextgen.git.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "repositories")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Repository {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private Long giteaRepoId;
    private String ownerId;
    private String status; // ACTIVE, ARCHIVED, IMPORTING

    @CreationTimestamp
    private LocalDateTime createdAt;
}
