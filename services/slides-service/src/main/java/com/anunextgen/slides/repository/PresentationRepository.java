package com.anunextgen.slides.repository;

import com.anunextgen.slides.entity.Presentation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PresentationRepository extends JpaRepository<Presentation, Long> {
    List<Presentation> findAllByOwnerId(String ownerId);
}
