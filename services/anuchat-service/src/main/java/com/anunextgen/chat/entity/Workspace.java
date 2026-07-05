package com.anunextgen.chat.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "chat_workspaces")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Workspace {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
}
