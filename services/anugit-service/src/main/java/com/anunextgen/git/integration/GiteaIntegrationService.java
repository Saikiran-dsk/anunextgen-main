package com.anunextgen.git.integration;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class GiteaIntegrationService {

    private final WebClient.Builder webClientBuilder;

    @Value("${gitea.url}")
    private String giteaUrl;

    @Value("${gitea.token}")
    private String giteaToken;

    private WebClient getWebClient() {
        return webClientBuilder.baseUrl(giteaUrl).build();
    }

    public Mono<Map> createRepository(String name, String description, boolean isPrivate) {
        return getWebClient()
                .post()
                .uri("/api/v1/user/repos")
                .header("Authorization", "token " + giteaToken)
                .bodyValue(Map.of(
                        "name", name,
                        "description", description,
                        "private", isPrivate
                ))
                .retrieve()
                .bodyToMono(Map.class);
    }

    public Mono<Map> getRepository(String owner, String repo) {
        return getWebClient()
                .get()
                .uri("/api/v1/repos/{owner}/{repo}", owner, repo)
                .header("Authorization", "token " + giteaToken)
                .retrieve()
                .bodyToMono(Map.class);
    }

    public Mono<Object[]> getCommits(String owner, String repo) {
        return getWebClient()
                .get()
                .uri("/api/v1/repos/{owner}/{repo}/commits", owner, repo)
                .header("Authorization", "token " + giteaToken)
                .retrieve()
                .bodyToMono(Object[].class);
    }
}
