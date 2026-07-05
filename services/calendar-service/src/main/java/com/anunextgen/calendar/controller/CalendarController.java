package com.anunextgen.calendar.controller;

import com.anunextgen.calendar.entity.Calendar;
import com.anunextgen.calendar.entity.Event;
import com.anunextgen.calendar.entity.EventParticipant;
import com.anunextgen.calendar.service.CalendarService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/calendar")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CalendarController {
    private final CalendarService calendarService;

    @PostMapping("/calendars")
    public Calendar createCalendar(@RequestBody Map<String, String> payload) {
        return calendarService.createCalendar(payload.get("userId"), payload.get("name"));
    }

    @GetMapping("/users/{userId}/calendars")
    public List<Calendar> listCalendars(@PathVariable String userId) {
        return calendarService.getUserCalendars(userId);
    }

    @PostMapping("/events")
    public Event createEvent(@RequestBody Map<String, Object> payload) {
        return calendarService.createEvent(
                Long.valueOf(payload.get("calendarId").toString()),
                (String) payload.get("title"),
                (String) payload.get("description"),
                LocalDateTime.parse((String) payload.get("startTime")),
                LocalDateTime.parse((String) payload.get("endTime")),
                (String) payload.get("location"),
                (String) payload.get("meetingId")
        );
    }

    @GetMapping("/calendars/{calendarId}/events")
    public List<Event> listEvents(@PathVariable Long calendarId) {
        return calendarService.getCalendarEvents(calendarId);
    }

    @PostMapping("/events/{eventId}/invite")
    public EventParticipant invite(@PathVariable Long eventId, @RequestBody Map<String, String> payload) {
        return calendarService.inviteParticipant(eventId, payload.get("userId"));
    }
}
