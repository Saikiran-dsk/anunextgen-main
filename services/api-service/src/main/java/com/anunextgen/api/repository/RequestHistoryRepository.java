package com.anunextgen.api.repository;

import com.anunextgen.api.entity.RequestHistory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RequestHistoryRepository extends JpaRepository<RequestHistory, Long> {
    Page<RequestHistory> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
}
