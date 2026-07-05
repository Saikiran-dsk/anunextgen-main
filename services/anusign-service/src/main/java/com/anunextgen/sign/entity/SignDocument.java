package com.anunextgen.sign.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "sign_documents")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SignDocument {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String ownerId;
    private String name;
    private String storageKey;
    
    @Enumerated(EnumType.STRING)
    private DocumentStatus status;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public enum DocumentStatus {
        DRAFT, SENT, VIEWED, SIGNED, COMPLETED, DECLINED
    }
}
