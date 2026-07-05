package com.anunextgen.calendar.repository;

import com.anunextgen.calendar.entity.EventParticipant;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EventParticipantRepository extends JpaRepository<EventParticipant, Long> {
    List<EventParticipant> findAllByEventId(Long eventId);
    List<EventParticipant> findAllByUserId(String userId);
}
