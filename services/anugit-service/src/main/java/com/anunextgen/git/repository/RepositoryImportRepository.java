package com.anunextgen.git.repository;

import com.anunextgen.git.entity.RepositoryImport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RepositoryImportRepository extends JpaRepository<RepositoryImport, Long> {
    List<RepositoryImport> findAllByUserId(String userId);
}
