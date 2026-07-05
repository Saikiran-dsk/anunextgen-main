package com.anunextgen.sharepoint.repository;

import com.anunextgen.sharepoint.entity.DocumentVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DocumentVersionRepository extends JpaRepository<DocumentVersion, Long> {
    List<DocumentVersion> findAllByDocumentIdOrderByVersionDesc(Long documentId);
}
