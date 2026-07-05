package com.anuverse.platform.controller;

import com.anuverse.platform.dto.TenantDTO;
import com.anuverse.platform.service.TenantService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/platform/tenants")
@RequiredArgsConstructor
public class TenantController {
    private final TenantService tenantService;

    @GetMapping
    @PreAuthorize("hasAuthority('platform.manage.tenants')")
    public ResponseEntity<List<TenantDTO>> getAllTenants() {
        return ResponseEntity.ok(tenantService.getAllTenants());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('platform.manage.tenants')")
    public ResponseEntity<TenantDTO> getTenantById(@PathVariable UUID id) {
        return ResponseEntity.ok(tenantService.getTenantById(id));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('platform.manage.tenants')")
    public ResponseEntity<TenantDTO> createTenant(@RequestBody TenantDTO dto) {
        return ResponseEntity.ok(tenantService.createTenant(dto));
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasAuthority('platform.manage.tenants')")
    public ResponseEntity<TenantDTO> updateTenant(@PathVariable UUID id, @RequestBody TenantDTO dto) {
        return ResponseEntity.ok(tenantService.updateTenant(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('platform.manage.tenants')")
    public ResponseEntity<Void> deleteTenant(@PathVariable UUID id) {
        tenantService.deleteTenant(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/suspend")
    @PreAuthorize("hasAuthority('platform.manage.tenants')")
    public ResponseEntity<Void> suspendTenant(@PathVariable UUID id) {
        tenantService.suspendTenant(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/activate")
    @PreAuthorize("hasAuthority('platform.manage.tenants')")
    public ResponseEntity<Void> activateTenant(@PathVariable UUID id) {
        tenantService.activateTenant(id);
        return ResponseEntity.noContent().build();
    }
}