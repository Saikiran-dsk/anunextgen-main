package com.anunextgen.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProxyRequest {
    private String method;
    private String url;
    private List<KeyValue> headers;
    private List<KeyValue> params;
    private String body;
    private String bodyType; // json, form-data, x-www-form-urlencoded, binary
    private Map<String, String> environmentVariables; // resolved from active env
    private AuthConfig auth;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class KeyValue {
        private String key;
        private String value;
        private boolean enabled;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AuthConfig {
        private String type;
        private String token;
        private String username;
        private String password;
    }
}
