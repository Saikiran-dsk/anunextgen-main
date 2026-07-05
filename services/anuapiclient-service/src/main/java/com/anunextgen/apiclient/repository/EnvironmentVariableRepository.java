package com.anunextgen.apiclient.repository;

import com.anunextgen.apiclient.entity.EnvironmentVariable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EnvironmentVariableRepository extends JpaRepository<EnvironmentVariable, Long> {
    List<EnvironmentVariable> findAllByEnvironmentId(Long environmentId);
}
