package com.anunextgen.planner.repository;

import com.anunextgen.planner.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findAllByOwnerId(String ownerId);
}
