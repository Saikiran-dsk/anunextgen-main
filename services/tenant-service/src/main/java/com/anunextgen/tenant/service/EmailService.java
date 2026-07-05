package com.anunextgen.tenant.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    @Value("${brevo.sender-name:AnuNextGen}")
    private String senderName;

    public void sendEmail(String to, String subject, String htmlContent) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail, senderName);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            System.out.println("[EMAIL] Sent email to: " + to);
        } catch (MessagingException | java.io.UnsupportedEncodingException e) {
            System.err.println("[EMAIL] Failed to send email to " + to + ": " + e.getMessage());
            throw new RuntimeException("Failed to send email", e);
        }
    }

    public void sendWelcomeEmail(String to, String name, String orgName, String loginUrl) {
        String html = String.format("""
            <div style="font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px;">
                <h2 style="color: #2563eb;">Welcome to AnuNextGen, %s!</h2>
                <p>Your organisation <strong>"%s"</strong> is ready.</p>
                <div style="margin: 30px 0;">
                    <a href="%s" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">Login to Workspace</a>
                </div>
                <p>🔑 <strong>Login with the email and password you used during registration.</strong></p>
                <p>Plan: <strong>TRIAL</strong> (14 days free)</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="font-size: 11px; color: #999;">If you didn't request this, please ignore this email.</p>
            </div>
            """, name, orgName, loginUrl);

        sendEmail(to, "Welcome to AnuNextGen!", html);
    }
}
