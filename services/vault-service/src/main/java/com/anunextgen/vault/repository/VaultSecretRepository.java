package com.anunextgen.vault.repository;

import com.anunextgen.vault.entity.VaultSecret;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface VaultSecretRepository extends JpaRepository<VaultSecret, Long> {
    List<VaultSecret> findAllByCategoryIdAndTenantId(Long categoryId, String tenantId);
    Optional<VaultSecret> findByIdAndTenantId(Long id, String tenantId);
}
