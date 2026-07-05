package com.anunextgen.planner.repository;

import com.anunextgen.planner.entity.Issue;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IssueRepository extends JpaRepository<Issue, Long> {
    List<Issue> findAllByProjectId(Long projectId);
    List<Issue> findAllBySprintId(Long sprintId);
}
