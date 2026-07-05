package com.anunextgen.notes.controller;

import com.anunextgen.notes.entity.NoteFile;
import com.anunextgen.notes.service.NotesService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class FileController {
    private final NotesService notesService;

    @PostMapping
    public NoteFile create(@RequestBody Map<String, String> payload) {
        return notesService.createFile(
                payload.get("userId"),
                payload.get("name"),
                payload.get("language"),
                payload.getOrDefault("content", "")
        );
    }

    @GetMapping
    public List<NoteFile> list(@RequestParam String userId) {
        return notesService.getUserFiles(userId);
    }

    @GetMapping("/{id}")
    public NoteFile get(@PathVariable Long id, @RequestParam String userId) {
        return notesService.getFile(userId, id);
    }

    @PutMapping("/{id}")
    public NoteFile update(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        return notesService.updateFile(id, payload.get("content"));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        notesService.deleteFile(id);
    }

    @PatchMapping("/{id}/rename")
    public void rename(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        notesService.renameFile(id, payload.get("title"));
    }

    @PostMapping("/{id}/duplicate")
    public NoteFile duplicate(@PathVariable Long id) {
        return notesService.duplicateFile(id);
    }

    @GetMapping("/recent")
    public List<NoteFile> getRecent(@RequestParam String userId) {
        return notesService.getRecentFiles(userId);
    }

    @GetMapping("/search")
    public List<NoteFile> search(@RequestParam String userId, @RequestParam String q) {
        return notesService.searchFiles(userId, q);
    }
}
