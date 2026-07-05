package com.anunextgen.git.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "repository_imports")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RepositoryImport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String userId;
    private String source; // GITHUB, BITBUCKET
    private String sourceRepoName;
    private String status; // PENDING, PROCESSING, COMPLETED, FAILED

    @CreationTimestamp
    private LocalDateTime createdAt;
}
