package com.anunextgen.notes.service;

import com.anunextgen.notes.entity.NoteFile;
import com.anunextgen.notes.entity.RecentFile;
import com.anunextgen.notes.repository.FileRepository;
import com.anunextgen.notes.repository.RecentFileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotesService {
    private final FileRepository fileRepository;
    private final RecentFileRepository recentFileRepository;

    public NoteFile createFile(String userId, String name, String language, String content) {
        String finalName = generateUniqueName(userId, name);
        NoteFile file = NoteFile.builder()
                .userId(userId)
                .name(finalName)
                .language(language)
                .content(content)
                .build();
        return fileRepository.save(file);
    }

    private String generateUniqueName(String userId, String baseName) {
        if (!fileRepository.existsByUserIdAndName(userId, baseName)) {
            return baseName;
        }

        String nameWithoutExt = baseName;
        String ext = "";
        int lastDot = baseName.lastIndexOf('.');
        if (lastDot > 0) {
            nameWithoutExt = baseName.substring(0, lastDot);
            ext = baseName.substring(lastDot);
        }

        int i = 1;
        while (true) {
            String newName = nameWithoutExt + " (" + i + ")" + ext;
            if (!fileRepository.existsByUserIdAndName(userId, newName)) {
                return newName;
            }
            i++;
        }
    }

    public List<NoteFile> getUserFiles(String userId) {
        return fileRepository.findAllByUserId(userId);
    }

    @Transactional
    public NoteFile getFile(String userId, Long fileId) {
        NoteFile file = fileRepository.findById(fileId).orElseThrow(() -> new RuntimeException("File not found"));
        updateRecentFile(userId, fileId);
        return file;
    }

    private void updateRecentFile(String userId, Long fileId) {
        RecentFile recent = recentFileRepository.findByUserIdAndFileId(userId, fileId)
                .orElse(RecentFile.builder().userId(userId).fileId(fileId).build());
        recent.setLastOpenedAt(LocalDateTime.now());
        recentFileRepository.save(recent);
    }

    @Transactional
    public NoteFile updateFile(Long id, String content) {
        NoteFile file = fileRepository.findById(id).orElseThrow(() -> new RuntimeException("File not found"));
        file.setContent(content);
        return fileRepository.save(file);
    }

    @Transactional
    public void renameFile(Long id, String newName) {
        NoteFile file = fileRepository.findById(id).orElseThrow(() -> new RuntimeException("File not found"));
        file.setName(newName);
        fileRepository.save(file);
    }

    @Transactional
    public void deleteFile(Long id) {
        fileRepository.deleteById(id);
        recentFileRepository.findAll().stream()
                .filter(rf -> rf.getFileId().equals(id))
                .forEach(rf -> recentFileRepository.delete(rf));
    }

    public List<NoteFile> getRecentFiles(String userId) {
        List<RecentFile> recents = recentFileRepository.findAllByUserIdOrderByLastOpenedAtDesc(userId);
        return recents.stream()
                .map(rf -> fileRepository.findById(rf.getFileId()))
                .filter(opt -> opt.isPresent())
                .map(opt -> opt.get())
                .limit(10)
                .collect(Collectors.toList());
    }

    public List<NoteFile> searchFiles(String userId, String query) {
        return fileRepository.searchFiles(userId, query);
    }

    @Transactional
    public NoteFile duplicateFile(Long id) {
        NoteFile original = fileRepository.findById(id).orElseThrow(() -> new RuntimeException("File not found"));
        return createFile(original.getUserId(), original.getName(), original.getLanguage(), original.getContent());
    }
}
