package com.anunextgen.slides.repository;

import com.anunextgen.slides.entity.PresentationState;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PresentationStateRepository extends JpaRepository<PresentationState, Long> {
    Optional<PresentationState> findByPresentationId(Long presentationId);
}
