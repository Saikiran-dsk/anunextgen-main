package com.anunextgen.vault.controller;

import com.anunextgen.vault.dto.SecretRequestDTO;
import com.anunextgen.vault.dto.SecretResponseDTO;
import com.anunextgen.vault.service.VaultService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/vault/secrets")
@RequiredArgsConstructor
public class SecretController {

    private final VaultService vaultService;

    @PostMapping
    public SecretResponseDTO createSecret(@RequestBody SecretRequestDTO request,
                                         @RequestHeader("X-Tenant-ID") String tenantId) {
        return vaultService.createSecret(request, tenantId);
    }

    @GetMapping
    public List<SecretResponseDTO> getSecrets(@RequestParam Long categoryId,
                                            @RequestHeader("X-Tenant-ID") String tenantId) {
        return vaultService.getSecrets(categoryId, tenantId);
    }

    @GetMapping("/{secretId}/value/{columnId}")
    public String revealSecretValue(@PathVariable Long secretId,
                                  @PathVariable Long columnId,
                                  @RequestHeader("X-Tenant-ID") String tenantId) {
        return vaultService.revealSecretValue(secretId, columnId, tenantId);
    }
}
