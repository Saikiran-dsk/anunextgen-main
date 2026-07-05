package com.anunextgen.meet.repository;

import com.anunextgen.meet.entity.Meeting;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MeetingRepository extends JpaRepository<Meeting, Long> {
    List<Meeting> findAllByHostId(String hostId);
}
