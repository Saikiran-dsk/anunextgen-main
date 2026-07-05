package com.anunextgen.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProxyResponse {
    private int status;
    private String statusText;
    private Map<String, String> headers;
    private String body;
    private long timeMs;
    private long sizeBytes;
    private ProxyTimeline timeline;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProxyTimeline {
        private long dnsMs;
        private long tcpMs;
        private long tlsMs;
        private long ttfbMs;
        private long downloadMs;
    }

    public static ProxyResponse error(Exception e) {
        return ProxyResponse.builder()
                .status(500)
                .statusText("Internal Server Error")
                .body("{\"error\": \"" + e.getMessage() + "\"}")
                .build();
    }
}
