package com.anunextgen.vault.repository;

import com.anunextgen.vault.entity.VaultSecretValue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface VaultSecretValueRepository extends JpaRepository<VaultSecretValue, Long> {
    Optional<VaultSecretValue> findBySecretIdAndColumnId(Long secretId, Long columnId);
}
