package com.anunextgen.planner.controller;

import com.anunextgen.planner.entity.Issue;
import com.anunextgen.planner.entity.Project;
import com.anunextgen.planner.entity.Sprint;
import com.anunextgen.planner.service.PlannerService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/planner")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PlannerController {
    private final PlannerService plannerService;

    @PostMapping("/projects")
    public Project createProject(@RequestBody Map<String, String> payload) {
        return plannerService.createProject(payload.get("ownerId"), payload.get("name"));
    }

    @GetMapping("/users/{userId}/projects")
    public List<Project> listProjects(@PathVariable String userId) {
        return plannerService.getUserProjects(userId);
    }

    @PostMapping("/issues")
    public Issue createIssue(@RequestBody Map<String, Object> payload) {
        return plannerService.createIssue(
                Long.valueOf(payload.get("projectId").toString()),
                (String) payload.get("title"),
                (String) payload.get("description"),
                (String) payload.get("type"),
                (String) payload.get("priority")
        );
    }

    @GetMapping("/projects/{projectId}/issues")
    public List<Issue> listIssues(@PathVariable Long projectId) {
        return plannerService.getProjectIssues(projectId);
    }

    @PatchMapping("/issues/{id}/status")
    public Issue updateStatus(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        return plannerService.updateIssueStatus(id, payload.get("status"));
    }

    @PostMapping("/sprints")
    public Sprint createSprint(@RequestBody Map<String, Object> payload) {
        return plannerService.createSprint(
                Long.valueOf(payload.get("projectId").toString()),
                (String) payload.get("name")
        );
    }

    @PostMapping("/issues/{issueId}/move-to-sprint/{sprintId}")
    public void moveToSprint(@PathVariable Long issueId, @PathVariable Long sprintId) {
        plannerService.moveIssueToSprint(issueId, sprintId);
    }
}
