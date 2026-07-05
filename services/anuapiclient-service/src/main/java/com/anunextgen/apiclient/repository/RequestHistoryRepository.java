package com.anunextgen.apiclient.repository;

import com.anunextgen.apiclient.entity.RequestHistory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface RequestHistoryRepository extends JpaRepository<RequestHistory, UUID> {
    Page<RequestHistory> findByTenantIdAndUserIdOrderByExecutedAtDesc(String tenantId, String userId, Pageable pageable);
    void deleteByTenantIdAndUserId(String tenantId, String userId);
}
