package com.anunextgen.chat.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "chat_message_reactions")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageReaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long messageId;
    private String userId;
    private String emoji;
}
