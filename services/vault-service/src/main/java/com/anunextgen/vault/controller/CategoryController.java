package com.anunextgen.vault.controller;

import com.anunextgen.vault.dto.CategoryRequestDTO;
import com.anunextgen.vault.dto.CategoryResponseDTO;
import com.anunextgen.vault.service.VaultService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/vault/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final VaultService vaultService;

    @PostMapping
    public CategoryResponseDTO createCategory(@RequestBody CategoryRequestDTO request, 
                                            @RequestHeader("X-Tenant-ID") String tenantId) {
        return vaultService.createCategory(request, tenantId);
    }

    @GetMapping
    public List<CategoryResponseDTO> getCategories(@RequestHeader("X-Tenant-ID") String tenantId) {
        return vaultService.getCategories(tenantId);
    }
}
