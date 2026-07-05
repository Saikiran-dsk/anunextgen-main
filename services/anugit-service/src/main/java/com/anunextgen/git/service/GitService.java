package com.anunextgen.git.service;

import com.anunextgen.git.entity.Repository;
import com.anunextgen.git.integration.GiteaIntegrationService;
import com.anunextgen.git.repository.RepositoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class GitService {

    private final RepositoryRepository repositoryRepository;
    private final GiteaIntegrationService giteaService;

    public Mono<Repository> createRepository(String userId, String name, String description, boolean isPrivate) {
        return giteaService.createRepository(name, description, isPrivate)
                .map(giteaRepo -> {
                    Repository repo = Repository.builder()
                            .name(name)
                            .giteaRepoId(Long.valueOf(giteaRepo.get("id").toString()))
                            .ownerId(userId)
                            .status("ACTIVE")
                            .build();
                    return repositoryRepository.save(repo);
                });
    }

    public List<Repository> getUserRepositories(String userId) {
        return repositoryRepository.findAllByOwnerId(userId);
    }

    public Mono<Object[]> getRepositoryCommits(String owner, String repoName) {
        return giteaService.getCommits(owner, repoName);
    }
}
