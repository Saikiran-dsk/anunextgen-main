package com.anunextgen.api.repository;

import com.anunextgen.api.entity.Environment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EnvironmentRepository extends JpaRepository<Environment, Long> {
    List<Environment> findByUserId(Long userId);
}
