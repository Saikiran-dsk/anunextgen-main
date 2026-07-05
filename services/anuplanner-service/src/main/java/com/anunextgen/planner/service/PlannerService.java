package com.anunextgen.planner.service;

import com.anunextgen.planner.entity.Issue;
import com.anunextgen.planner.entity.Project;
import com.anunextgen.planner.entity.Sprint;
import com.anunextgen.planner.repository.IssueRepository;
import com.anunextgen.planner.repository.ProjectRepository;
import com.anunextgen.planner.repository.SprintRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PlannerService {
    private final ProjectRepository projectRepository;
    private final SprintRepository sprintRepository;
    private final IssueRepository issueRepository;

    public Project createProject(String ownerId, String name) {
        Project project = Project.builder()
                .ownerId(ownerId)
                .name(name)
                .build();
        return projectRepository.save(project);
    }

    public List<Project> getUserProjects(String userId) {
        return projectRepository.findAllByOwnerId(userId);
    }

    public Issue createIssue(Long projectId, String title, String description, String type, String priority) {
        Issue issue = Issue.builder()
                .projectId(projectId)
                .title(title)
                .description(description)
                .type(type)
                .priority(priority)
                .status("TODO")
                .build();
        return issueRepository.save(issue);
    }

    public List<Issue> getProjectIssues(Long projectId) {
        return issueRepository.findAllByProjectId(projectId);
    }

    public Issue updateIssueStatus(Long issueId, String newStatus) {
        Issue issue = issueRepository.findById(issueId).orElseThrow();
        issue.setStatus(newStatus);
        return issueRepository.save(issue);
    }

    public Sprint createSprint(Long projectId, String name) {
        Sprint sprint = Sprint.builder()
                .projectId(projectId)
                .name(name)
                .status("PLANNED")
                .build();
        return sprintRepository.save(sprint);
    }

    public void moveIssueToSprint(Long issueId, Long sprintId) {
        Issue issue = issueRepository.findById(issueId).orElseThrow();
        issue.setSprintId(sprintId);
        issueRepository.save(issue);
    }
}
