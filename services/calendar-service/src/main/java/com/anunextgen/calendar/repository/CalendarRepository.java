package com.anunextgen.calendar.repository;

import com.anunextgen.calendar.entity.Calendar;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CalendarRepository extends JpaRepository<Calendar, Long> {
    List<Calendar> findAllByUserId(String userId);
}
