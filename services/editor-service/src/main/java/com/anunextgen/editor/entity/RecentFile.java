package com.anunextgen.editor.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "recent_files")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecentFile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @ManyToOne
    @JoinColumn(name = "file_id", nullable = false)
    private FileNode file;

    @Column(name = "last_opened_at")
    private LocalDateTime lastOpenedAt;

    @PrePersist
    @PreUpdate
    protected void onUpdate() {
        lastOpenedAt = LocalDateTime.now();
    }
}
