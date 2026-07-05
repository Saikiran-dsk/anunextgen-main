package com.anunextgen.vault.repository;

import com.anunextgen.vault.entity.VaultCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface VaultCategoryRepository extends JpaRepository<VaultCategory, Long> {
    List<VaultCategory> findAllByTenantId(String tenantId);
    Optional<VaultCategory> findByIdAndTenantId(Long id, String tenantId);
}
