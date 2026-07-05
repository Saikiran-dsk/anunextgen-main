package com.anunextgen.notifications.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class NotificationService {
    public void sendEmail(String to, String subject, String body) {
        log.info("Sending Email to: {}, Subject: {}, Body: {}", to, subject, body);
        // Mock email sending
    }
}
