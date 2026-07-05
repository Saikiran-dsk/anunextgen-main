package com.anunextgen.sharepoint.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "sp_workspace_members")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkspaceMember {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long workspaceId;
    private String userId;
    private String role; // ADMIN, EDITOR, VIEWER
}
