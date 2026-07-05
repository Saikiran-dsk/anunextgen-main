package com.anunextgen.api.controller;

import com.anunextgen.api.dto.ProxyRequest;
import com.anunextgen.api.dto.ProxyResponse;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import java.net.InetAddress;
import java.net.URL;
import java.util.Map;

@RestController
@RequestMapping("/api/proxy")
public class ProxyController {

    private final RestTemplate restTemplate = new RestTemplate();

    @PostMapping("/execute")
    public ResponseEntity<ProxyResponse> execute(
            @RequestBody ProxyRequest proxyRequest,
            @RequestHeader(value = "X-Tenant-ID", defaultValue = "default") String tenantId,
            @RequestHeader(value = "Authorization", required = false) String token
    ) {
        long startTime = System.currentTimeMillis();

        try {
            validateTargetUrl(proxyRequest.getUrl());

            // 1. Build outgoing headers
            HttpHeaders headers = new HttpHeaders();
            if (proxyRequest.getHeaders() != null) {
                proxyRequest.getHeaders().stream()
                        .filter(ProxyRequest.KeyValue::isEnabled)
                        .forEach(kv -> headers.add(kv.getKey(), kv.getValue()));
            }

            // 2. Handle Auth
            if (proxyRequest.getAuth() != null) {
                if ("bearer".equalsIgnoreCase(proxyRequest.getAuth().getType())) {
                    headers.setBearerAuth(proxyRequest.getAuth().getToken());
                } else if ("basic".equalsIgnoreCase(proxyRequest.getAuth().getType())) {
                    headers.setBasicAuth(proxyRequest.getAuth().getUsername(), proxyRequest.getAuth().getPassword());
                }
            }

            // 3. Execute request
            HttpEntity<String> entity = new HttpEntity<>(proxyRequest.getBody(), headers);
            ResponseEntity<String> response = restTemplate.exchange(
                    proxyRequest.getUrl(),
                    HttpMethod.valueOf(proxyRequest.getMethod().toUpperCase()),
                    entity,
                    String.class
            );

            long duration = System.currentTimeMillis() - startTime;

            ProxyResponse proxyResponse = ProxyResponse.builder()
                    .status(response.getStatusCode().value())
                    .statusText(response.getStatusCode().toString())
                    .headers(response.getHeaders().toSingleValueMap())
                    .body(response.getBody())
                    .timeMs(duration)
                    .sizeBytes(response.getBody() != null ? response.getBody().length() : 0)
                    .build();

            // TODO: Save to history async if needed
            
            return ResponseEntity.ok(proxyResponse);

        } catch (HttpClientErrorException ex) {
            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(ProxyResponse.builder()
                            .status(ex.getStatusCode().value())
                            .statusText(ex.getStatusCode().toString())
                            .body(ex.getResponseBodyAsString())
                            .timeMs(System.currentTimeMillis() - startTime)
                            .build());
        } catch (HttpServerErrorException ex) {
            return ResponseEntity
                    .status(ex.getStatusCode())
                    .body(ProxyResponse.error(ex));
        } catch (ResourceAccessException ex) {
            return ResponseEntity
                    .status(HttpStatus.BAD_GATEWAY)
                    .body(ProxyResponse.builder()
                            .status(502)
                            .statusText("Bad Gateway")
                            .body("{\"error\": \"Could not connect to " + proxyRequest.getUrl() + "\"}")
                            .timeMs(System.currentTimeMillis() - startTime)
                            .build());
        } catch (SecurityException ex) {
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body(ProxyResponse.builder()
                            .status(403)
                            .statusText("Forbidden")
                            .body("{\"error\": \"" + ex.getMessage() + "\"}")
                            .timeMs(System.currentTimeMillis() - startTime)
                            .build());
        } catch (Exception ex) {
            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ProxyResponse.error(ex));
        }
    }

    private void validateTargetUrl(String url) throws SecurityException {
        try {
            InetAddress address = InetAddress.getByName(new URL(url).getHost());
            if (address.isLoopbackAddress() ||
                    address.isSiteLocalAddress() ||
                    address.isLinkLocalAddress()) {
                throw new SecurityException("Requests to internal addresses are not allowed");
            }
        } catch (Exception e) {
            if (e instanceof SecurityException) throw (SecurityException) e;
            throw new SecurityException("Invalid target URL: " + url);
        }
    }
}
