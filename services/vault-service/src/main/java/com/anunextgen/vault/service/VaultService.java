package com.anunextgen.vault.service;

import com.anunextgen.vault.dto.*;
import com.anunextgen.vault.entity.*;
import com.anunextgen.vault.encryption.EncryptionService;
import com.anunextgen.vault.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VaultService {

    private final VaultCategoryRepository categoryRepository;
    private final VaultSecretRepository secretRepository;
    private final VaultSecretValueRepository secretValueRepository;
    private final EncryptionService encryptionService;

    @Transactional
    public CategoryResponseDTO createCategory(CategoryRequestDTO request, String tenantId) {
        VaultCategory category = VaultCategory.builder()
                .name(request.getName())
                .tenantId(tenantId)
                .build();

        category = categoryRepository.save(category);

        final VaultCategory savedCategory = category;
        List<VaultCategoryColumn> columns;

        if (request.getColumnDefinition() != null && !request.getColumnDefinition().isBlank()) {
            columns = parseColumnDefinition(request.getColumnDefinition(), savedCategory);
        } else {
            columns = request.getColumns().stream()
                    .map(col -> VaultCategoryColumn.builder()
                            .category(savedCategory)
                            .columnName(col.getName())
                            .columnType(col.getType())
                            .build())
                    .collect(Collectors.toList());
        }

        category.setColumns(columns);
        category = categoryRepository.save(category);

        return mapToCategoryResponse(category);
    }

    private List<VaultCategoryColumn> parseColumnDefinition(String definition, VaultCategory category) {
        String[] parts = definition.split(",");
        List<VaultCategoryColumn> columns = new java.util.ArrayList<>();
        for (int i = 0; i < parts.length; i++) {
            String name = parts[i].trim();
            if (name.isEmpty()) continue;

            String type = recognizeType(name);
            columns.add(VaultCategoryColumn.builder()
                    .category(category)
                    .columnName(name)
                    .columnType(type)
                    .orderIndex(i)
                    .build());
        }
        return columns;
    }

    private String recognizeType(String name) {
        String lowercase = name.toLowerCase();
        if (lowercase.contains("password") || lowercase.contains("secret") || 
            lowercase.contains("key") || lowercase.contains("token")) {
            return "PASSWORD";
        }
        if (lowercase.contains("url") || lowercase.contains("link") || 
            lowercase.contains("website") || lowercase.contains("uri")) {
            return "URL";
        }
        return "TEXT";
    }

    public List<CategoryResponseDTO> getCategories(String tenantId) {
        return categoryRepository.findAllByTenantId(tenantId).stream()
                .map(this::mapToCategoryResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public SecretResponseDTO createSecret(SecretRequestDTO request, String tenantId) {
        VaultCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        VaultSecret secret = VaultSecret.builder()
                .category(category)
                .tenantId(tenantId)
                .build();

        secret = secretRepository.save(secret);

        for (SecretRequestDTO.SecretValueDTO valueDTO : request.getValues()) {
            VaultCategoryColumn column = category.getColumns().stream()
                    .filter(col -> col.getId().equals(valueDTO.getColumnId()))
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException("Column not found"));

            boolean isSensitive = "PASSWORD".equals(column.getColumnType()) || "SECRET".equals(column.getColumnType());
            
            VaultSecretValue value = VaultSecretValue.builder()
                    .secret(secret)
                    .column(column)
                    .build();

            if (isSensitive) {
                value.setEncryptedValue(encryptionService.encrypt(valueDTO.getValue()));
            } else {
                value.setPlainValue(valueDTO.getValue());
            }

            secretValueRepository.save(value);
        }

        return mapToSecretResponse(secret);
    }

    public List<SecretResponseDTO> getSecrets(Long categoryId, String tenantId) {
        return secretRepository.findAllByCategoryIdAndTenantId(categoryId, tenantId).stream()
                .map(this::mapToSecretResponse)
                .collect(Collectors.toList());
    }

    public String revealSecretValue(Long secretId, Long columnId, String tenantId) {
        VaultSecret secret = secretRepository.findByIdAndTenantId(secretId, tenantId)
                .orElseThrow(() -> new RuntimeException("Secret not found"));

        VaultSecretValue value = secretValueRepository.findBySecretIdAndColumnId(secretId, columnId)
                .orElseThrow(() -> new RuntimeException("Value not found"));

        if (value.getEncryptedValue() != null) {
            return encryptionService.decrypt(value.getEncryptedValue());
        }
        return value.getPlainValue();
    }

    private CategoryResponseDTO mapToCategoryResponse(VaultCategory category) {
        return CategoryResponseDTO.builder()
                .id(category.getId())
                .name(category.getName())
                .columns(category.getColumns().stream()
                        .map(col -> CategoryResponseDTO.ColumnResponseDTO.builder()
                                .id(col.getId())
                                .name(col.getColumnName())
                                .type(col.getColumnType())
                                .build())
                        .collect(Collectors.toList()))
                .build();
    }

    private SecretResponseDTO mapToSecretResponse(VaultSecret secret) {
        return SecretResponseDTO.builder()
                .id(secret.getId())
                .categoryId(secret.getCategory().getId())
                .values(secret.getValues().stream()
                        .map(val -> SecretResponseDTO.SecretValueResponseDTO.builder()
                                .columnId(val.getColumn().getId())
                                .columnName(val.getColumn().getColumnName())
                                .columnType(val.getColumn().getColumnType())
                                .value(val.getEncryptedValue() != null ? "********" : val.getPlainValue())
                                .build())
                        .collect(Collectors.toList()))
                .build();
    }
}
