package com.anunextgen.sign.repository;

import com.anunextgen.sign.entity.Signer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SignerRepository extends JpaRepository<Signer, Long> {
    List<Signer> findAllByDocumentId(Long documentId);
    List<Signer> findAllByEmail(String email);
}
