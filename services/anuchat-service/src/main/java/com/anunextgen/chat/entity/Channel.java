package com.anunextgen.chat.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "chat_channels")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Channel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long workspaceId;
    private String name;
    private boolean isPrivate;
}
