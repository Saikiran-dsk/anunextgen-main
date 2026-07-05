package com.anunextgen.api.service;

import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;
import org.springframework.http.HttpMethod;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class ExecutionEngine {
    private final WebClient webClient;

    public ExecutionEngine(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    public String resolveVariables(String input, Map<String, String> variables) {
        if (input == null || variables == null) return input;
        
        Pattern pattern = Pattern.compile("\\{\\{(.+?)\\}\\}");
        Matcher matcher = pattern.matcher(input);
        StringBuilder sb = new StringBuilder();
        
        while (matcher.find()) {
            String key = matcher.group(1);
            String replacement = variables.getOrDefault(key, matcher.group(0));
            matcher.appendReplacement(sb, Matcher.quoteReplacement(replacement));
        }
        matcher.appendTail(sb);
        return sb.toString();
    }

    public Mono<String> executeRequest(String method, String url, Map<String, String> headers, String body) {
        WebClient.RequestBodySpec request = webClient.method(HttpMethod.valueOf(method.toUpperCase()))
                .uri(url);

        if (headers != null) {
            headers.forEach(request::header);
        }

        if (body != null && !body.isEmpty()) {
            return request.bodyValue(body)
                    .retrieve()
                    .bodyToMono(String.class);
        }

        return request.retrieve()
                .bodyToMono(String.class);
    }
}
