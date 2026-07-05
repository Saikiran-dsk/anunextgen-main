package com.anunextgen.meet.repository;

import com.anunextgen.meet.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findAllByMeetingIdOrderByCreatedAtAsc(Long meetingId);
}
