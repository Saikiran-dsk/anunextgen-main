package com.anunextgen.git.controller;

import com.anunextgen.git.entity.Repository;
import com.anunextgen.git.service.GitService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/repos")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class GitController {

    private final GitService gitService;

    @PostMapping
    public Mono<Repository> createRepo(@RequestBody Map<String, Object> payload) {
        return gitService.createRepository(
                (String) payload.get("userId"),
                (String) payload.get("name"),
                (String) payload.get("description"),
                (boolean) payload.getOrDefault("private", false)
        );
    }

    @GetMapping("/users/{userId}")
    public List<Repository> listRepos(@PathVariable String userId) {
        return gitService.getUserRepositories(userId);
    }

    @GetMapping("/{owner}/{repo}/commits")
    public Mono<Object[]> getCommits(@PathVariable String owner, @PathVariable String repo) {
        return gitService.getRepositoryCommits(owner, repo);
    }
}
