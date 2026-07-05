package com.anunextgen.mail.controller;

import com.anunextgen.mail.entity.MailDomain;
import com.anunextgen.mail.entity.MailMessage;
import com.anunextgen.mail.entity.MailUser;
import com.anunextgen.mail.service.MailService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mail")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MailController {
    private final MailService mailService;

    @PostMapping("/domains")
    public MailDomain addDomain(@RequestBody Map<String, String> payload) {
        return mailService.addDomain(payload.get("tenantId"), payload.get("domainName"));
    }

    @PostMapping("/users")
    public MailUser createMailbox(@RequestBody Map<String, Object> payload) {
        return mailService.createMailbox(
                (String) payload.get("tenantId"),
                Long.valueOf(payload.get("domainId").toString()),
                (String) payload.get("email"),
                (String) payload.get("displayName")
        );
    }

    @GetMapping("/messages/inbox")
    public List<MailMessage> getInbox(@RequestParam String email) {
        return mailService.getInbox(email);
    }

    @GetMapping("/messages/sent")
    public List<MailMessage> getSent(@RequestParam String email) {
        return mailService.getSent(email);
    }

    @PostMapping("/send")
    public MailMessage sendEmail(@RequestBody Map<String, String> payload) {
        return mailService.sendEmail(
                payload.get("tenantId"),
                payload.get("from"),
                payload.get("to"),
                payload.get("subject"),
                payload.get("body")
        );
    }

    @PostMapping("/domains/{id}/verify")
    public MailDomain verifyDomain(@PathVariable Long id) {
        return mailService.verifyDomain(id);
    }
}
