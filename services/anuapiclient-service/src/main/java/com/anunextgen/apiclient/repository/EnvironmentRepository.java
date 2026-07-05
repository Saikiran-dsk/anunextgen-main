package com.anunextgen.apiclient.repository;

import com.anunextgen.apiclient.entity.Environment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface EnvironmentRepository extends JpaRepository<Environment, UUID> {
    List<Environment> findByTenantIdAndUserId(String tenantId, String userId);
    Environment findByTenantIdAndUserIdAndIsActiveTrue(String tenantId, String userId);
    java.util.Optional<Environment> findByTenantIdAndUserIdAndIsGlobal(String tenantId, String userId, boolean isGlobal);
}
