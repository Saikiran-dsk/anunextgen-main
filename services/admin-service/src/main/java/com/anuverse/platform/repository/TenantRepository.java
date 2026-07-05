package com.anuverse.platform.repository;

import com.anuverse.platform.entity.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TenantRepository extends JpaRepository<Tenant, UUID> {
    Optional<Tenant> findByWorkspaceSlug(String workspaceSlug);
    long countByStatus(Tenant.TenantStatus status);
}