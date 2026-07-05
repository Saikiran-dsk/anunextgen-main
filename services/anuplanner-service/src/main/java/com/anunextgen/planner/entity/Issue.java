package com.anunextgen.planner.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "issues")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Issue {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long projectId;
    private Long sprintId;
    
    private String title;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    private String status; // BACKLOG, TODO, IN_PROGRESS, REVIEW, DONE
    private String priority; // LOW, MEDIUM, HIGH, CRITICAL
    private String type; // STORY, TASK, BUG, EPIC
    
    private String assigneeId;
    private String reporterId;

    @CreationTimestamp
    private LocalDateTime createdAt;
}
