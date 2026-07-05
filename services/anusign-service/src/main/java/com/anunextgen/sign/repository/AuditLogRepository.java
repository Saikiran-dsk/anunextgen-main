package com.anunextgen.sign.repository;

import com.anunextgen.sign.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findAllByDocumentIdOrderByTimestampDesc(Long documentId);
}
