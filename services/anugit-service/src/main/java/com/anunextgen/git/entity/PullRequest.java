package com.anunextgen.git.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "pull_requests")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PullRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long repositoryId;
    private String title;
    private String status; // OPEN, CLOSED, MERGED
    private String sourceBranch;
    private String targetBranch;
    private String creatorId;

    @CreationTimestamp
    private LocalDateTime createdAt;
}
