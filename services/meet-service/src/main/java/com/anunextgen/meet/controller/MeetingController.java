package com.anunextgen.meet.controller;

import com.anunextgen.meet.entity.Meeting;
import com.anunextgen.meet.service.MeetingService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/meetings")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MeetingController {
    private final MeetingService meetingService;

    @PostMapping
    public Meeting create(@RequestBody Map<String, String> payload) {
        return meetingService.createMeeting(payload.get("hostId"), payload.get("title"));
    }

    @GetMapping
    public List<Meeting> list() {
        return meetingService.getActiveMeetings();
    }

    @PostMapping("/{id}/end")
    public void end(@PathVariable Long id) {
        meetingService.endMeeting(id);
    }
}
