package com.anunextgen.slides.controller;

import com.anunextgen.slides.entity.Presentation;
import com.anunextgen.slides.service.SlidesService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/presentations")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SlidesController {
    private final SlidesService slidesService;

    @PostMapping
    public Presentation create(@RequestBody Map<String, String> payload) {
        return slidesService.createPresentation(payload.get("title"), payload.get("ownerId"));
    }

    @GetMapping
    public List<Presentation> list(@RequestParam String ownerId) {
        return slidesService.getUserPresentations(ownerId);
    }

    @GetMapping("/{id}")
    public Presentation get(@PathVariable Long id) {
        return slidesService.getPresentation(id);
    }

    @PatchMapping("/{id}")
    public void rename(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        slidesService.renamePresentation(id, payload.get("title"));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        slidesService.deletePresentation(id);
    }
}
