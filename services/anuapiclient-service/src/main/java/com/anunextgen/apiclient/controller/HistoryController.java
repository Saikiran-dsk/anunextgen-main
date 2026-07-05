package com.anunextgen.apiclient.controller;

import com.anunextgen.apiclient.entity.RequestHistory;
import com.anunextgen.apiclient.repository.RequestHistoryRepository;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import com.anunextgen.apiclient.config.TenantContext;
import jakarta.transaction.Transactional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Objects;
import java.util.UUID;

@RestController
@RequestMapping("/api/history")
@RequiredArgsConstructor
public class HistoryController {

    private final RequestHistoryRepository historyRepository;

    @GetMapping
    public Page<RequestHistory> getHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return historyRepository.findByTenantIdAndUserIdOrderByExecutedAtDesc(
            TenantContext.getCurrentTenant(),
            TenantContext.getCurrentUser(),
            PageRequest.of(page, size)
        );
    }

    @PostMapping
    public RequestHistory create(@RequestBody HistoryRequest request) {
        RequestHistory entry = RequestHistory.builder()
                .tenantId(TenantContext.getCurrentTenant())
                .userId(TenantContext.getCurrentUser())
                .method(request.getMethod())
                .url(request.getUrl())
                .responseStatus(request.getStatus())
                .responseTimeMs(request.getResponseTime())
                .responseSizeBytes(request.getResponseSize())
                .requestSnapshot(request.getRequestSnapshot())
                .responseSnapshot(request.getResponseSnapshot())
                .build();
        return historyRepository.save(entry);
    }

    @DeleteMapping
    @Transactional
    public ResponseEntity<Void> clearHistory() {
        historyRepository.deleteByTenantIdAndUserId(
            TenantContext.getCurrentTenant(),
            TenantContext.getCurrentUser()
        );
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEntry(@PathVariable UUID id) {
        return historyRepository.findById(id)
                .filter(entry -> Objects.equals(entry.getTenantId(), TenantContext.getCurrentTenant()) && 
                                 Objects.equals(entry.getUserId(), TenantContext.getCurrentUser()))
                .map(entry -> {
                    historyRepository.delete(entry);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @Data
    public static class HistoryRequest {
        private String method;
        private String url;
        private int status;
        private String statusText;
        private long responseTime;
        private long responseSize;
        private String requestSnapshot;
        private String responseSnapshot;
    }
}
