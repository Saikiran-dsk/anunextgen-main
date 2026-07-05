package com.anunextgen.sign.repository;

import com.anunextgen.sign.entity.SignDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DocumentRepository extends JpaRepository<SignDocument, Long> {
    List<SignDocument> findAllByOwnerId(String ownerId);
}
