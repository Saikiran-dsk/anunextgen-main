package com.anunextgen.mail.service;

import com.anunextgen.mail.entity.MailDomain;
import com.anunextgen.mail.entity.MailMessage;
import com.anunextgen.mail.entity.MailUser;
import com.anunextgen.mail.repository.MailDomainRepository;
import com.anunextgen.mail.repository.MailMessageRepository;
import com.anunextgen.mail.repository.MailUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class MailService {
    private final MailDomainRepository domainRepository;
    private final MailUserRepository userRepository;
    private final MailMessageRepository messageRepository;

    public MailDomain addDomain(String tenantId, String domainName) {
        MailDomain domain = MailDomain.builder()
                .tenantId(tenantId)
                .domainName(domainName)
                .status("PENDING")
                .build();
        return domainRepository.save(domain);
    }

    public MailUser createMailbox(String tenantId, Long domainId, String email, String displayName) {
        MailUser user = MailUser.builder()
                .tenantId(tenantId)
                .domainId(domainId)
                .email(email)
                .displayName(displayName)
                .build();
        return userRepository.save(user);
    }

    public void processIncomingEmail(String from, String to, String subject, String body) {
        // Verification: ensure recipient mailbox exists
        userRepository.findByEmail(to).ifPresent(user -> {
            MailMessage msg = MailMessage.builder()
                    .tenantId(user.getTenantId())
                    .fromEmail(from)
                    .toEmail(to)
                    .subject(subject)
                    .body(body)
                    .folder("INBOX")
                    .isRead(false)
                    .build();
            messageRepository.save(msg);
            log.info("Stored incoming email for {}", to);
        });
    }

    public MailMessage sendEmail(String tenantId, String from, String to, String subject, String body) {
        // In reality, this would call an upstream SMTP provider
        MailMessage msg = MailMessage.builder()
                .tenantId(tenantId)
                .fromEmail(from)
                .toEmail(to)
                .subject(subject)
                .body(body)
                .folder("SENT")
                .isRead(true)
                .build();
        return messageRepository.save(msg);
    }

    public List<MailMessage> getInbox(String email) {
        return messageRepository.findAllByToEmailAndFolderOrderByReceivedAtDesc(email, "INBOX");
    }

    public List<MailMessage> getSent(String email) {
        return messageRepository.findAllByFromEmailAndFolderOrderByReceivedAtDesc(email, "SENT");
    }

    public MailDomain verifyDomain(Long domainId) {
        return domainRepository.findById(domainId).map(domain -> {
            // Simulate DNS check (MX, SPF, DKIM)
            domain.setStatus("VERIFIED");
            return domainRepository.save(domain);
        }).orElseThrow(() -> new RuntimeException("Domain not found"));
    }
}
