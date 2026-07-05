package com.anunextgen.api.controller;

import com.anunextgen.api.service.ExecutionEngine;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;
import java.util.Map;

@RestController
@RequestMapping("/api/execute")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ExecutionController {
    private final ExecutionEngine executionEngine;

    @PostMapping
    public Mono<String> execute(@RequestBody ExecutionRequest request) {
        return executionEngine.executeRequest(
                request.getMethod(),
                request.getUrl(),
                request.getHeaders(),
                request.getBody()
        );
    }

    @Data
    public static class ExecutionRequest {
        private String method;
        private String url;
        private Map<String, String> headers;
        private String body;
    }
}
