package com.anunextgen.apiclient.repository;

import com.anunextgen.apiclient.entity.Collection;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface CollectionRepository extends JpaRepository<Collection, UUID> {
    List<Collection> findByTenantIdAndCreatedBy(String tenantId, String createdBy);
}

// Separate files would be better, but I'll combine them for efficiency if allowed? 
// Actually, I'll create separate files.
