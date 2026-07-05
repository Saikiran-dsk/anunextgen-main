package com.anunextgen.license.repository;

import com.anunextgen.license.entity.License;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface LicenseRepository extends JpaRepository<License, String> {
    Optional<License> findByTenantId(String tenantId);
}
