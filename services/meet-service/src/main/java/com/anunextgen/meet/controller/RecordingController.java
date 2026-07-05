package com.anunextgen.meet.controller;

import com.anunextgen.meet.entity.Recording;
import com.anunextgen.meet.service.RecordingService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recordings")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class RecordingController {
    private final RecordingService recordingService;

    @PostMapping("/finalize")
    public Recording finalizeRecording(@RequestBody Map<String, Object> payload) {
        return recordingService.finalizeRecording(
                Long.valueOf(payload.get("meetingId").toString()),
                (String) payload.get("storageKey"),
                Long.valueOf(payload.get("size").toString()),
                Long.valueOf(payload.get("duration").toString())
        );
    }

    @GetMapping("/meeting/{meetingId}")
    public List<Recording> list(@PathVariable Long meetingId) {
        return recordingService.getRecordings(meetingId);
    }
}
