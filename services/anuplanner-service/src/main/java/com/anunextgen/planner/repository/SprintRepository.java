package com.anunextgen.planner.repository;

import com.anunextgen.planner.entity.Sprint;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SprintRepository extends JpaRepository<Sprint, Long> {
    List<Sprint> findAllByProjectId(Long projectId);
}
