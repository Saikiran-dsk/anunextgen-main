package com.anunextgen.notifications.controller;

import com.anunextgen.notifications.service.NotificationService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {
    private final NotificationService notificationService;

    @PostMapping("/send-email")
    public ResponseEntity<Void> sendEmail(@RequestBody EmailRequest request) {
        notificationService.sendEmail(request.getTo(), request.getSubject(), request.getBody());
        return ResponseEntity.ok().build();
    }

    @Data
    public static class EmailRequest {
        private String to;
        private String subject;
        private String body;
    }
}
