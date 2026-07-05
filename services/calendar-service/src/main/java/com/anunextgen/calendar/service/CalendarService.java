package com.anunextgen.calendar.service;

import com.anunextgen.calendar.entity.Calendar;
import com.anunextgen.calendar.entity.Event;
import com.anunextgen.calendar.entity.EventParticipant;
import com.anunextgen.calendar.repository.CalendarRepository;
import com.anunextgen.calendar.repository.EventParticipantRepository;
import com.anunextgen.calendar.repository.EventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CalendarService {
    private final CalendarRepository calendarRepository;
    private final EventRepository eventRepository;
    private final EventParticipantRepository participantRepository;

    public Calendar createCalendar(String userId, String name) {
        Calendar calendar = Calendar.builder()
                .userId(userId)
                .name(name)
                .build();
        return calendarRepository.save(calendar);
    }

    public List<Calendar> getUserCalendars(String userId) {
        return calendarRepository.findAllByUserId(userId);
    }

    public Event createEvent(Long calendarId, String title, String description, LocalDateTime start, LocalDateTime end, String location, String meetingId) {
        Event event = Event.builder()
                .calendarId(calendarId)
                .title(title)
                .description(description)
                .startTime(start)
                .endTime(end)
                .location(location)
                .meetingId(meetingId)
                .build();
        return eventRepository.save(event);
    }

    public List<Event> getCalendarEvents(Long calendarId) {
        return eventRepository.findAllByCalendarId(calendarId);
    }

    public EventParticipant inviteParticipant(Long eventId, String userId) {
        EventParticipant participant = EventParticipant.builder()
                .eventId(eventId)
                .userId(userId)
                .status("INVITED")
                .build();
        return participantRepository.save(participant);
    }
}
