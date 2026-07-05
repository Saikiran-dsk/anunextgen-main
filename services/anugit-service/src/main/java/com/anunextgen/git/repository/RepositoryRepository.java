package com.anunextgen.git.repository;

import com.anunextgen.git.entity.Repository;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RepositoryRepository extends JpaRepository<Repository, Long> {
    List<Repository> findAllByOwnerId(String ownerId);
    java.util.Optional<Repository> findByGiteaRepoId(Long giteaRepoId);
}
