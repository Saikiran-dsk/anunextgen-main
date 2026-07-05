package com.anunextgen.api.repository;

import com.anunextgen.api.entity.EnvironmentVariable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnvironmentVariableRepository extends JpaRepository<EnvironmentVariable, Long> {
}
