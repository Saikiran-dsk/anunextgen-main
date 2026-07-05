package com.anunextgen.apiclient.controller;

import com.anunextgen.apiclient.entity.ApiRequest;
import com.anunextgen.apiclient.repository.ApiRequestRepository;
import lombok.RequiredArgsConstructor;
import com.anunextgen.apiclient.config.TenantContext;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;
import java.util.UUID;

@RestController
@RequestMapping("/api/requests")
@RequiredArgsConstructor
public class ApiRequestController {

    private final ApiRequestRepository apiRequestRepository;

    @GetMapping("/{id}")
    public ResponseEntity<ApiRequest> getById(@PathVariable UUID id) {
        return apiRequestRepository.findById(id)
                .filter(request -> Objects.equals(request.getTenantId(), TenantContext.getCurrentTenant()) && 
                                  Objects.equals(request.getUserId(), TenantContext.getCurrentUser()))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/drafts")
    public List<ApiRequest> getAllDrafts() {
        return apiRequestRepository.findByCollectionIdIsNullAndTenantIdAndUserIdOrderBySortOrderAsc(
            TenantContext.getCurrentTenant(),
            TenantContext.getCurrentUser()
        );
    }

    @PostMapping
    public ApiRequest create(@RequestBody ApiRequest request) {
        request.setTenantId(TenantContext.getCurrentTenant());
        request.setUserId(TenantContext.getCurrentUser());
        return apiRequestRepository.save(request);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiRequest> update(@PathVariable UUID id, @RequestBody ApiRequest details) {
        return apiRequestRepository.findById(id)
                .filter(request -> Objects.equals(request.getTenantId(), TenantContext.getCurrentTenant()) && 
                                  Objects.equals(request.getUserId(), TenantContext.getCurrentUser()))
                .map(request -> {
                    request.setName(details.getName());
                    request.setMethod(details.getMethod());
                    request.setUrl(details.getUrl());
                    request.setHeaders(details.getHeaders());
                    request.setParams(details.getParams());
                    request.setBody(details.getBody());
                    request.setAuth(details.getAuth());
                    request.setPreScript(details.getPreScript());
                    request.setPostScript(details.getPostScript());
                    request.setSortOrder(details.getSortOrder());
                    request.setCollectionId(details.getCollectionId());
                    return ResponseEntity.ok(apiRequestRepository.save(request));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        return apiRequestRepository.findById(id)
                .filter(request -> Objects.equals(request.getTenantId(), TenantContext.getCurrentTenant()) && 
                                  Objects.equals(request.getUserId(), TenantContext.getCurrentUser()))
                .map(request -> {
                    apiRequestRepository.delete(request);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
