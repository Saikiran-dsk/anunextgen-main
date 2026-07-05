package com.anunextgen.anunote.service;

import com.anunextgen.anunote.dto.*;
import com.anunextgen.anunote.entity.Note;
import com.anunextgen.anunote.exception.NoteNotFoundException;
import com.anunextgen.anunote.repository.NoteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class NoteService {

    private final NoteRepository noteRepository;

    public List<NoteSummaryDTO> getAllNotes(String userId, String search, int limit) {
        List<Note> notes;
        
        if (search != null && !search.isBlank()) {
            notes = noteRepository.searchNotes(userId, search);
        } else {
            notes = noteRepository.findByUserIdAndIsDeletedFalseOrderByIsStarredDescUpdatedAtDesc(userId);
        }
        
        return notes.stream()
                .limit(limit)
                .map(this::toSummaryDTO)
                .collect(Collectors.toList());
    }

    public List<NoteSummaryDTO> getRecentNotes(String userId) {
        return noteRepository.findRecentNotes(userId)
                .stream()
                .map(this::toSummaryDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public NoteDetailDTO getNoteById(UUID id, String userId) {
        Note note = noteRepository.findByIdAndUserIdAndIsDeletedFalse(id, userId)
                .orElseThrow(() -> new NoteNotFoundException(id));
        
        noteRepository.updateLastOpenedAt(id);
        note.setLastOpenedAt(OffsetDateTime.now());
        
        return toDetailDTO(note);
    }

    @Transactional
    public NoteDetailDTO createNote(NoteCreateRequest request, String userId, String lastEditedBy) {
        String title = request.getTitle() != null ? request.getTitle() : "Untitled";
        String content = request.getContent() != null ? request.getContent() : "";
        String type = request.getType() != null ? request.getType() : "notes";
        
        Note note = Note.builder()
                .userId(userId)
                .title(title)
                .type(type)
                .content(content)
                .contentSize((long) content.getBytes().length)
                .isShared(request.getIsShared() != null ? request.getIsShared() : false)
                .isSaved(request.getIsSaved() != null ? request.getIsSaved() : false)
                .lastEditedBy(lastEditedBy)
                .isDeleted(false)
                .build();
        
        Note savedNote = noteRepository.save(note);
        log.info("Created note with id: {} for user: {}", savedNote.getId(), userId);
        
        return toDetailDTO(savedNote);
    }

    @Transactional
    public NoteDetailDTO updateNote(UUID id, NoteUpdateRequest request, String userId, String lastEditedBy) {
        Note note = noteRepository.findByIdAndUserIdAndIsDeletedFalse(id, userId)
                .orElseThrow(() -> new NoteNotFoundException(id));
        
        if (request.getTitle() != null) note.setTitle(request.getTitle());
        if (request.getContent() != null) {
            note.setContent(request.getContent());
            note.setContentSize((long) request.getContent().getBytes().length);
        }
        if (request.getIsStarred() != null) note.setIsStarred(request.getIsStarred());
        if (request.getIsShared() != null) note.setIsShared(request.getIsShared());
        if (request.getIsSaved() != null) note.setIsSaved(request.getIsSaved());
        note.setLastEditedBy(lastEditedBy);
        
        Note savedNote = noteRepository.save(note);
        log.info("Updated note: {}", id);
        
        return toDetailDTO(savedNote);
    }

    @Transactional
    public NoteRenameResponse renameNote(UUID id, NoteRenameRequest request, String userId, String lastEditedBy) {
        Note note = noteRepository.findByIdAndUserIdAndIsDeletedFalse(id, userId)
                .orElseThrow(() -> new NoteNotFoundException(id));
        
        note.setTitle(request.getTitle());
        note.setLastEditedBy(lastEditedBy);
        
        Note savedNote = noteRepository.save(note);
        log.info("Renamed note: {} to: {}", id, request.getTitle());
        
        return new NoteRenameResponse(savedNote.getId(), savedNote.getTitle(), savedNote.getUpdatedAt());
    }

    @Transactional
    public NoteDetailDTO duplicateNote(UUID id, String userId, String lastEditedBy) {
        Note originalNote = noteRepository.findByIdAndUserIdAndIsDeletedFalse(id, userId)
                .orElseThrow(() -> new NoteNotFoundException(id));
        
        Note duplicateNote = Note.builder()
                .userId(userId)
                .title(originalNote.getTitle() + "_copy")
                .type(originalNote.getType())
                .content(originalNote.getContent())
                .contentSize(originalNote.getContentSize())
                .isStarred(false)
                .isShared(false)
                .isSaved(originalNote.getIsSaved())
                .lastEditedBy(lastEditedBy)
                .isDeleted(false)
                .build();
        
        Note savedNote = noteRepository.save(duplicateNote);
        log.info("Duplicated note: {} to new note: {}", id, savedNote.getId());
        
        return toDetailDTO(savedNote);
    }

    @Transactional
    public void softDelete(UUID id, String userId) {
        Note note = noteRepository.findByIdAndUserIdAndIsDeletedFalse(id, userId)
                .orElseThrow(() -> new NoteNotFoundException(id));
        
        noteRepository.softDelete(id, userId);
        log.info("Soft deleted note: {}", id);
    }

    @Transactional
    public StarResponse toggleStar(UUID id, String userId) {
        Note note = noteRepository.findByIdAndUserIdAndIsDeletedFalse(id, userId)
                .orElseThrow(() -> new NoteNotFoundException(id));
        
        Boolean newStarStatus = !note.getIsStarred();
        noteRepository.updateStarStatus(id, userId, newStarStatus);
        log.info("Toggled star for note: {} to: {}", id, newStarStatus);
        
        return new StarResponse(id, newStarStatus);
    }

    public NoteDownloadResponse getNoteForDownload(UUID id, String userId) {
        Note note = noteRepository.findByIdAndUserIdAndIsDeletedFalse(id, userId)
                .orElseThrow(() -> new NoteNotFoundException(id));
        
        return new NoteDownloadResponse(note.getTitle(), note.getContent());
    }

    private NoteSummaryDTO toSummaryDTO(Note note) {
        return NoteSummaryDTO.builder()
                .id(note.getId())
                .title(note.getTitle())
                .type(note.getType())
                .size(formatSize(note.getContentSize()))
                .updatedAt(note.getUpdatedAt())
                .lastOpenedAt(note.getLastOpenedAt())
                .isStarred(note.getIsStarred())
                .isShared(note.getIsShared())
                .isSaved(note.getIsSaved())
                .lastEditedBy(note.getLastEditedBy())
                .build();
    }

    private NoteDetailDTO toDetailDTO(Note note) {
        SharedByDTO sharedBy = null;
        if (note.getSharedByName() != null || note.getSharedByAvatar() != null) {
            sharedBy = SharedByDTO.builder()
                    .name(note.getSharedByName())
                    .avatar(note.getSharedByAvatar())
                    .build();
        }

        return NoteDetailDTO.builder()
                .id(note.getId())
                .title(note.getTitle())
                .type(note.getType())
                .content(note.getContent())
                .size(formatSize(note.getContentSize()))
                .createdAt(note.getCreatedAt())
                .updatedAt(note.getUpdatedAt())
                .isStarred(note.getIsStarred())
                .isShared(note.getIsShared())
                .isSaved(note.getIsSaved())
                .sharedBy(sharedBy)
                .accessLevel(note.getAccessLevel())
                .lastEditedBy(note.getLastEditedBy())
                .build();
    }

    private String formatSize(Long bytes) {
        if (bytes == null || bytes == 0) return "0 B";
        if (bytes < 1024) return bytes + " B";
        int exp = (int) (Math.log(bytes) / Math.log(1024));
        String pre = "KMGTPE".charAt(exp - 1) + "";
        return String.format("%.1f %sB", bytes / Math.pow(1024, exp), pre);
    }

    public StorageUsageDTO getStorageUsage(String userId) {
        Long usedBytes = noteRepository.calculateStorageUsage(userId);
        if (usedBytes == null) usedBytes = 0L;
        
        long totalBytes = 10L * 1024 * 1024 * 1024; // 10 GB Default
        double percentage = (double) usedBytes / totalBytes * 100;
        
        return StorageUsageDTO.builder()
                .usedBytes(usedBytes)
                .totalBytes(totalBytes)
                .percentage(Math.round(percentage * 100.0) / 100.0)
                .usedFormatted(formatSize(usedBytes))
                .totalFormatted(formatSize(totalBytes))
                .build();
    }

    public record NoteUpdateResponse(UUID id, OffsetDateTime updatedAt) {}
    public record NoteRenameResponse(UUID id, String title, OffsetDateTime updatedAt) {}
    public record StarResponse(UUID id, Boolean isStarred) {}
    public record NoteDownloadResponse(String title, String content) {}
}