package com.anunextgen.tenant.repository;

import com.anunextgen.tenant.entity.Organisation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface OrganisationRepository extends JpaRepository<Organisation, UUID> {
    Optional<Organisation> findBySlug(String slug);
    boolean existsBySlug(String slug);
    boolean existsByName(String name);
}
