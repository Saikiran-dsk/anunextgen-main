package com.anunextgen.admin.repository;

import com.anunextgen.admin.entity.Plan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PlanRepository extends JpaRepository<Plan, Long> {

    List<Plan> findByActiveTrue();

    Plan findByName(String name);
}