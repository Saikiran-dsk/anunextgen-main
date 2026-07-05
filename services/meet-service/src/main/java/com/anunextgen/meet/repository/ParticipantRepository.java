package com.anunextgen.meet.repository;

import com.anunextgen.meet.entity.Participant;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ParticipantRepository extends JpaRepository<Participant, Long> {
    List<Participant> findAllByMeetingId(Long meetingId);
}
