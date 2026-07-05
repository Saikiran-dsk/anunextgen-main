package com.anunextgen.admin.controller;

import com.anunextgen.admin.entity.AuditLog;
import com.anunextgen.admin.service.AdminService;
import org.springframework.http.HttpMethod;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpMethod;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/tenants")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class TenantController {

    private final RestTemplate restTemplate;
    private final AdminService adminService;

    @Value("${TENANT_SERVICE_URL:http://tenant-service:8080}")
    private String tenantServiceUrl;

    @GetMapping
    public ResponseEntity<Page<Map<String, Object>>> getTenants(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status) {

        try {
            Map<String, Object> params = new HashMap<>();
            params.put("page", page);
            params.put("size", size);
            if (search != null) params.put("search", search);
            if (status != null) params.put("status", status);

            ResponseEntity<List<Map<String, Object>>> response = restTemplate.exchange(
                    tenantServiceUrl + "/api/tenants/list",
                    HttpMethod.GET,
                    null,
                    new org.springframework.core.ParameterizedTypeReference<List<Map<String, Object>>>() {}
            );

            List<Map<String, Object>> tenants = response.getBody();
            int totalElements = tenants != null ? tenants.size() : 0;
            int totalPages = (int) Math.ceil((double) totalElements / size);

            Page<Map<String, Object>> pageResponse = new PageImpl<>(
                    tenants != null ? tenants.subList(page * size, Math.min((page + 1) * size, tenants.size())) : List.of(),
                    PageRequest.of(page, size),
                    totalElements
            );

            return ResponseEntity.ok(pageResponse);
        } catch (Exception e) {
            return ResponseEntity.ok(new PageImpl<>(List.of()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getTenant(@PathVariable String id) {
        try {
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    tenantServiceUrl + "/api/tenants/" + id,
                    HttpMethod.GET,
                    null,
                    new org.springframework.core.ParameterizedTypeReference<Map<String, Object>>() {}
            );
            return ResponseEntity.ok(response.getBody());
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Void> updateTenantStatus(@PathVariable String id, @RequestBody StatusRequest request) {
        try {
            Map<String, Object> tenant = new HashMap<>();
            tenant.put("id", id);
            tenant.put("status", request.status);
            restTemplate.exchange(
                    tenantServiceUrl + "/api/tenants/" + id,
                    HttpMethod.PUT,
                    new org.springframework.http.HttpEntity<>(tenant),
                    new org.springframework.core.ParameterizedTypeReference<Void>() {}
            );
            adminService.createAuditLog(
                    "UPDATE_TENANT_STATUS",
                    "System",
                    "Updated tenant " + id + " status to " + request.status
            );
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTenant(@PathVariable String id) {
        try {
            restTemplate.exchange(
                    tenantServiceUrl + "/api/tenants/" + id,
                    HttpMethod.DELETE,
                    null,
                    new org.springframework.core.ParameterizedTypeReference<Void>() {}
            );
            adminService.createAuditLog(
                    "DELETE_TENANT",
                    "System",
                    "Deleted tenant " + id
            );
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @Data
    public static class StatusRequest {
        private String status;
    }
}