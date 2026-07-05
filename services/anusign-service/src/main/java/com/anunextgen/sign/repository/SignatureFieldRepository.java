package com.anunextgen.sign.repository;

import com.anunextgen.sign.entity.SignatureField;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SignatureFieldRepository extends JpaRepository<SignatureField, Long> {
    List<SignatureField> findAllByDocumentId(Long documentId);
}
