package com.anunextgen.sharepoint.repository;

import com.anunextgen.sharepoint.entity.DocumentComment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DocumentCommentRepository extends JpaRepository<DocumentComment, Long> {
    List<DocumentComment> findAllByDocumentIdOrderByCreatedAtDesc(Long documentId);
}
