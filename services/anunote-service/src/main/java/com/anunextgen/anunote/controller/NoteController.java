package com.anunextgen.anunote.controller;

import com.anunextgen.anunote.dto.*;
import com.anunextgen.anunote.service.NoteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/notes")
@RequiredArgsConstructor
public class NoteController {

    private final NoteService noteService;

    @GetMapping
    public ResponseEntity<List<NoteSummaryDTO>> getAllNotes(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "50") int limit) {
        String userId = jwt.getSubject();
        List<NoteSummaryDTO> notes = noteService.getAllNotes(userId, search, limit);
        return ResponseEntity.ok(notes);
    }

    @GetMapping("/recent")
    public ResponseEntity<List<NoteSummaryDTO>> getRecentNotes(
            @AuthenticationPrincipal Jwt jwt) {
        String userId = jwt.getSubject();
        List<NoteSummaryDTO> notes = noteService.getRecentNotes(userId);
        return ResponseEntity.ok(notes);
    }

    @GetMapping("/storage")
    public ResponseEntity<StorageUsageDTO> getStorageUsage(
            @AuthenticationPrincipal Jwt jwt) {
        String userId = jwt.getSubject();
        StorageUsageDTO storageUsage = noteService.getStorageUsage(userId);
        return ResponseEntity.ok(storageUsage);
    }

    @GetMapping("/{id}")
    public ResponseEntity<NoteDetailDTO> getNote(
            @PathVariable UUID id,
            @AuthenticationPrincipal Jwt jwt) {
        String userId = jwt.getSubject();
        NoteDetailDTO note = noteService.getNoteById(id, userId);
        return ResponseEntity.ok(note);
    }

    @PostMapping
    public ResponseEntity<NoteDetailDTO> createNote(
            @RequestBody(required = false) NoteCreateRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        String userId = jwt.getSubject();
        String lastEditedBy = getUsername(jwt);
        NoteDetailDTO note = noteService.createNote(
                request != null ? request : new NoteCreateRequest(), 
                userId,
                lastEditedBy
        );
        return ResponseEntity.ok(note);
    }

    @PutMapping("/{id}")
    public ResponseEntity<NoteDetailDTO> updateNote(
            @PathVariable UUID id,
            @RequestBody NoteUpdateRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        String userId = jwt.getSubject();
        String lastEditedBy = getUsername(jwt);
        NoteDetailDTO response = noteService.updateNote(id, request, userId, lastEditedBy);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/rename")
    public ResponseEntity<NoteService.NoteRenameResponse> renameNote(
            @PathVariable UUID id,
            @Valid @RequestBody NoteRenameRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        String userId = jwt.getSubject();
        String lastEditedBy = getUsername(jwt);
        NoteService.NoteRenameResponse response = noteService.renameNote(id, request, userId, lastEditedBy);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/duplicate")
    public ResponseEntity<NoteDetailDTO> duplicateNote(
            @PathVariable UUID id,
            @AuthenticationPrincipal Jwt jwt) {
        String userId = jwt.getSubject();
        String lastEditedBy = getUsername(jwt);
        NoteDetailDTO note = noteService.duplicateNote(id, userId, lastEditedBy);
        return ResponseEntity.ok(note);
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<String> downloadNote(
            @PathVariable UUID id,
            @AuthenticationPrincipal Jwt jwt) {
        String userId = jwt.getSubject();
        NoteService.NoteDownloadResponse download = noteService.getNoteForDownload(id, userId);
        
        String encodedFilename = URLEncoder.encode(download.title() + ".txt", StandardCharsets.UTF_8)
                .replace("+", "%20");
        
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, MediaType.TEXT_PLAIN_VALUE)
                .header(HttpHeaders.CONTENT_DISPOSITION, 
                        "attachment; filename=\"" + encodedFilename + "\"")
                .body(download.content());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNote(
            @PathVariable UUID id,
            @AuthenticationPrincipal Jwt jwt) {
        String userId = jwt.getSubject();
        noteService.softDelete(id, userId);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/star")
    public ResponseEntity<NoteService.StarResponse> toggleStar(
            @PathVariable UUID id,
            @AuthenticationPrincipal Jwt jwt) {
        String userId = jwt.getSubject();
        NoteService.StarResponse response = noteService.toggleStar(id, userId);
        return ResponseEntity.ok(response);
    }

    private String getUsername(Jwt jwt) {
        String name = jwt.getClaimAsString("name");
        if (name == null || name.isBlank()) {
            name = jwt.getClaimAsString("preferred_username");
        }
        if (name == null || name.isBlank()) {
            name = jwt.getSubject();
        }
        return name;
    }
}