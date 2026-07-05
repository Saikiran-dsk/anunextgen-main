package com.anunextgen.tenant.controller;

import com.anunextgen.tenant.dto.RegistrationRequest;
import com.anunextgen.tenant.dto.RegistrationResponse;
import com.anunextgen.tenant.service.TenantRegistrationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
@RequestMapping("/api/public/tenant")
@RequiredArgsConstructor
public class TenantRegistrationController {

    private final TenantRegistrationService registrationService;

    @PostMapping("/register")
    public ResponseEntity<RegistrationResponse> register(@Valid @RequestBody RegistrationRequest request) {
        return ResponseEntity.ok(registrationService.registerTenant(request));
    }

    @GetMapping("/verify-email/{token}")
    public ResponseEntity<Void> verifyEmail(@PathVariable String token) {
        String redirectPath = registrationService.verifyEmail(token);
        return ResponseEntity.status(302).location(URI.create(redirectPath)).build();
    }
}
