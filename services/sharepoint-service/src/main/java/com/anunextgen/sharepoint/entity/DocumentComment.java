package com.anunextgen.sharepoint.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "sp_document_comments")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentComment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long documentId;
    private String userId;
    private String comment;

    @CreationTimestamp
    private LocalDateTime createdAt;
}
