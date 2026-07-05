package com.anunextgen.vault.repository;

import com.anunextgen.vault.entity.VaultCategoryColumn;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VaultCategoryColumnRepository extends JpaRepository<VaultCategoryColumn, Long> {
}
