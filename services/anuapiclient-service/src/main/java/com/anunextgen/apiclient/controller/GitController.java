package com.anunextgen.apiclient.controller;

import com.anunextgen.apiclient.entity.Collection;
import com.anunextgen.apiclient.repository.CollectionRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/git")
@RequiredArgsConstructor
public class GitController {

    private final CollectionRepository collectionRepository;
    private final ObjectMapper objectMapper;
    private final WebClient.Builder webClientBuilder;

    @PostMapping("/verify")
    public Mono<ResponseEntity<Map<String, Object>>> verifyConnection(@RequestBody GitCredentials credentials) {
        WebClient webClient = webClientBuilder.build();
        
        return webClient.get()
                .uri("https://api.github.com/user")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + credentials.getToken())
                .header(HttpHeaders.ACCEPT, "application/vnd.github.v3+json")
                .retrieve()
                .onStatus(status -> status.isError(), response -> Mono.error(new RuntimeException("Invalid token")))
                .bodyToMono(Map.class)
                .map(user -> ResponseEntity.ok(Map.of("success", true, "username", user.get("login"))))
                .onErrorResume(e -> Mono.just(ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("success", false, "error", e.getMessage()))));
    }

    @PostMapping("/push/{collectionId}")
    public Mono<ResponseEntity<Map<String, Object>>> pushCollection(@PathVariable UUID collectionId, @RequestBody GitCredentials credentials) {
        Collection collection = collectionRepository.findById(collectionId).orElse(null);
        if (collection == null) {
            return Mono.just(ResponseEntity.notFound().build());
        }

        try {
            // Serialize collection to .anu format (JSON)
            String content = objectMapper.writerWithDefaultPrettyPrinter().writeValueAsString(collection);
            String encodedContent = Base64.getEncoder().encodeToString(content.getBytes());
            
            String repoName = collection.getName().toLowerCase().replace(" ", "-");
            String path = repoName + ".anu";
            String url = String.format("https://api.github.com/repos/%s/%s/contents/%s", credentials.getUsername(), repoName, path);

            WebClient webClient = webClientBuilder.build();

            // 1. Check if file exists to get SHA
            return webClient.get()
                    .uri(url)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + credentials.getToken())
                    .retrieve()
                    .bodyToMono(Map.class)
                    .map(fileInfo -> (String) fileInfo.get("sha"))
                    .onErrorResume(e -> Mono.empty()) // File doesn't exist
                    .flatMap(sha -> {
                        // 2. Push (Create or Update)
                        Map<String, Object> body = new HashMap<>();
                        body.put("message", "Sync collection: " + collection.getName() + " (.anu format)");
                        body.put("content", encodedContent);
                        if (sha != null) {
                            body.put("sha", sha);
                        }

                        return webClient.put()
                                .uri(url)
                                .header(HttpHeaders.AUTHORIZATION, "Bearer " + credentials.getToken())
                                .bodyValue(body)
                                .retrieve()
                                .bodyToMono(Map.class)
                                .map(res -> {
                                    collection.setVcsStatus("synced");
                                    collectionRepository.save(collection);
                                    return ResponseEntity.ok(Map.of("success", true, "url", res.get("content")));
                                });
                    })
                    .onErrorResume(e -> Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("success", false, "error", e.getMessage()))));

        } catch (Exception e) {
            return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("success", false, "error", e.getMessage())));
        }
    }

    @Data
    public static class GitCredentials {
        private String token;
        private String username;
    }
}
