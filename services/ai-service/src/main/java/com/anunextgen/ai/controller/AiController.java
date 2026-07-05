package com.anunextgen.ai.controller;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    @PostMapping("/explain")
    public ResponseEntity<AiExplanation> explain(@RequestBody AiExplainRequest request) {
        // Mocking AI response for now since we don't have a real Claude API key here
        String explanation = "### Response Analysis\n" +
                "The request was a " + request.getMethod() + " to " + request.getUrl() + ".\n" +
                "The response status is " + request.getResponseStatus() + ".\n\n" +
                "**Potential Issues:**\n" +
                "- Check if the URL is correct.\n" +
                "- Verify headers are properly set.\n\n" +
                "**Next Steps:**\n" +
                "1. Try adding an Authorization header.\n" +
                "2. Check the response body for more details.";
        
        return ResponseEntity.ok(new AiExplanation(explanation));
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AiExplainRequest {
        private String method;
        private String url;
        private String requestHeaders;
        private String requestBody;
        private int responseStatus;
        private String responseStatusText;
        private String responseHeaders;
        private String responseBody;
        private long responseTimeMs;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AiExplanation {
        private String explanation;
    }
}
