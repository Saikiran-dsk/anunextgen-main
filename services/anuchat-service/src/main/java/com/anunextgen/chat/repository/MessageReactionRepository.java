package com.anunextgen.chat.repository;

import com.anunextgen.chat.entity.MessageReaction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MessageReactionRepository extends JpaRepository<MessageReaction, Long> {
    List<MessageReaction> findAllByMessageId(Long messageId);
}
