package com.anunextgen.calendar.repository;

import com.anunextgen.calendar.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findAllByCalendarId(Long calendarId);
}
