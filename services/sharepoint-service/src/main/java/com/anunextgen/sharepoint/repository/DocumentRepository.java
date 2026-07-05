package com.anunextgen.sharepoint.repository;

import com.anunextgen.sharepoint.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findAllByLibraryId(Long libraryId);
}
