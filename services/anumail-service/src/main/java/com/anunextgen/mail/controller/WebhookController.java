package com.anunextgen.mail.controller;

import com.anunextgen.mail.service.MailService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/mail/incoming")
@RequiredArgsConstructor
public class WebhookController {
    private final MailService mailService;

    @PostMapping
    public void handleIncomingEmail(@RequestBody IncomingEmailRequest request) {
        mailService.processIncomingEmail(
                request.getFrom(),
                request.getTo(),
                request.getSubject(),
                request.getTextBody()
        );
    }

    @Data
    public static class IncomingEmailRequest {
        private String from;
        private String to;
        private String subject;
        private String textBody;
        private String htmlBody;
    }
}
