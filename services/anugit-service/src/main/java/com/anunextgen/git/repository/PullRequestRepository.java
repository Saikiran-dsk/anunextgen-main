package com.anunextgen.git.repository;

import com.anunextgen.git.entity.PullRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PullRequestRepository extends JpaRepository<PullRequest, Long> {
    List<PullRequest> findAllByRepositoryId(Long repositoryId);
}
