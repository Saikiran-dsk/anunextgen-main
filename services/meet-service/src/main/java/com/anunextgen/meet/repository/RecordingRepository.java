package com.anunextgen.meet.repository;

import com.anunextgen.meet.entity.Recording;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RecordingRepository extends JpaRepository<Recording, Long> {
    List<Recording> findAllByMeetingId(Long meetingId);
}
