package com.anunextgen.chat.repository;

import com.anunextgen.chat.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {
    List<Message> findAllByChannelIdOrderByCreatedAtAsc(Long channelId);
    List<Message> findAllByParentMessageIdOrderByCreatedAtAsc(Long parentMessageId);
}
