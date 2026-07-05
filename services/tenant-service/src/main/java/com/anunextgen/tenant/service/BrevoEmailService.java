package com.anunextgen.tenant.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Map;

// @Service
@RequiredArgsConstructor
public class BrevoEmailService {

    private final WebClient.Builder webClientBuilder;

    @Value("${brevo.api-key}")
    private String apiKey;

    @Value("${brevo.sender-email:duddukurisaikiran03@gmail.com}")
    private String senderEmail;

    @Value("${brevo.sender-name:AnuNextGen}")
    private String senderName;

    private static final String BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

    public Mono<Void> sendEmail(String toEmail, String toName, String subject, String htmlContent) {
        Map<String, Object> body = Map.of(
            "sender", Map.of("name", senderName, "email", senderEmail),
            "to", List.of(Map.of("email", toEmail, "name", toName)),
            "subject", subject,
            "htmlContent", htmlContent
        );

        return webClientBuilder.build()
            .post()
            .uri(BREVO_API_URL)
            .header("api-key", apiKey)
            .bodyValue(body)
            .retrieve()
            .onStatus(status -> status.isError(), response -> 
                response.bodyToMono(String.class)
                    .flatMap(errorBody -> {
                        System.err.println("Brevo Email Error body: " + errorBody);
                        return Mono.<Throwable>error(new RuntimeException("Failed to send email via Brevo: " + errorBody));
                    })
            )
            .toBodilessEntity()
            .then();
    }

    public void sendWelcomeVerification(String toEmail, String name, String orgName, String verifyUrl, String workspaceEmail, String tempPassword) {
        String html = String.format("""
            <div style="font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px;">
                <h2 style="color: #2563eb;">Welcome to AnuNextGen, %s!</h2>
                <p>Your organisation <strong>"%s"</strong> is ready.</p>
                <div style="margin: 30px 0;">
                    <a href="%s" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; rounded: 8px;">Verify Email</a>
                    <p style="font-size: 12px; color: #666; margin-top: 10px;">(Link expires in 24 hours)</p>
                </div>
                <p>📧 <strong>Your workspace email:</strong> %s</p>
                <p>🔑 <strong>Your temporary password:</strong> %s</p>
                <p style="font-size: 13px; color: #666;">(Change this on your first login)</p>
                <p>Plan: <strong>TRIAL</strong> (14 days free)</p>
            </div>
            """, name, orgName, verifyUrl, workspaceEmail, tempPassword);
        
        sendEmail(toEmail, name, "Welcome to AnuNextGen!", html);
    }
    
    // Additional templates can be added here...
}
