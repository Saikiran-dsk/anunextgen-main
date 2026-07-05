package com.anunextgen.slides.service;

import com.anunextgen.slides.entity.Presentation;
import com.anunextgen.slides.entity.PresentationState;
import com.anunextgen.slides.repository.PresentationRepository;
import com.anunextgen.slides.repository.PresentationStateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SlidesService {
    private final PresentationRepository presentationRepository;
    private final PresentationStateRepository stateRepository;

    public Presentation createPresentation(String title, String ownerId) {
        Presentation pres = Presentation.builder()
                .title(title)
                .ownerId(ownerId)
                .build();
        return presentationRepository.save(pres);
    }

    public List<Presentation> getUserPresentations(String ownerId) {
        return presentationRepository.findAllByOwnerId(ownerId);
    }

    public Presentation getPresentation(Long id) {
        return presentationRepository.findById(id).orElseThrow();
    }

    @Transactional
    public void renamePresentation(Long id, String title) {
        Presentation pres = getPresentation(id);
        pres.setTitle(title);
        presentationRepository.save(pres);
    }

    @Transactional
    public void deletePresentation(Long id) {
        presentationRepository.deleteById(id);
        stateRepository.findByPresentationId(id).ifPresent(stateRepository::delete);
    }

    public byte[] getPresentationState(Long presentationId) {
        return stateRepository.findByPresentationId(presentationId)
                .map(PresentationState::getYjsState)
                .orElse(new byte[0]);
    }

    @Transactional
    public void updatePresentationState(Long presentationId, byte[] update) {
        PresentationState state = stateRepository.findByPresentationId(presentationId)
                .orElse(PresentationState.builder().presentationId(presentationId).build());
        state.setYjsState(update);
        stateRepository.save(state);
    }
}
