package com.anunextgen.api.repository;

import com.anunextgen.api.entity.Request;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RequestRepository extends JpaRepository<Request, Long> {
    List<Request> findByCollectionId(Long collectionId);
}
