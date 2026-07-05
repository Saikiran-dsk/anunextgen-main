package com.anunextgen.editor.service;

import com.anunextgen.editor.entity.FileNode;
import com.anunextgen.editor.entity.RecentFile;
import com.anunextgen.editor.repository.FileRepository;
import com.anunextgen.editor.repository.RecentFileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class FileService {
    private final FileRepository fileRepository;
    private final RecentFileRepository recentFileRepository;

    public List<FileNode> getFiles(Long userId) {
        return fileRepository.findByUserId(userId);
    }

    public Optional<FileNode> getFile(String id) {
        return fileRepository.findById(id);
    }

    @Transactional
    public FileNode saveFile(FileNode file) {
        FileNode saved = fileRepository.save(file);
        updateRecentFiles(saved.getUserId(), saved);
        return saved;
    }

    @Transactional
    public void deleteFile(String id) {
        fileRepository.deleteById(id);
    }

    @Transactional
    public FileNode duplicateFile(String id) {
        FileNode original = fileRepository.findById(id).orElseThrow();
        String name = original.getName();
        String baseName = name;
        String extension = "";
        
        int dotIndex = name.lastIndexOf('.');
        if (dotIndex != -1) {
            baseName = name.substring(0, dotIndex);
            extension = name.substring(dotIndex);
        }

        List<FileNode> existingFiles = fileRepository.findByUserId(original.getUserId());
        String newName = findNextAvailableName(baseName, extension, existingFiles);

        FileNode duplicate = FileNode.builder()
                .name(newName)
                .language(original.getLanguage())
                .content(original.getContent())
                .userId(original.getUserId())
                .build();

        return saveFile(duplicate);
    }

    private String findNextAvailableName(String baseName, String extension, List<FileNode> existingFiles) {
        int maxNum = 0;
        Pattern pattern = Pattern.compile(Pattern.quote(baseName) + " \\((\\d+)\\)" + Pattern.quote(extension));
        
        for (FileNode file : existingFiles) {
            if (file.getName().equals(baseName + extension)) {
                maxNum = Math.max(maxNum, 0);
            }
            Matcher matcher = pattern.matcher(file.getName());
            if (matcher.matches()) {
                maxNum = Math.max(maxNum, Integer.parseInt(matcher.group(1)));
            }
        }
        
        if (maxNum == 0 && !nameExists(baseName + extension, existingFiles)) {
             return baseName + extension;
        }

        return baseName + " (" + (maxNum + 1) + ")" + extension;
    }

    private boolean nameExists(String name, List<FileNode> files) {
        return files.stream().anyMatch(f -> f.getName().equalsIgnoreCase(name));
    }

    @Transactional
    public void updateRecentFiles(Long userId, FileNode file) {
        Optional<RecentFile> existing = recentFileRepository.findByUserIdAndFileId(userId, file.getId());
        if (existing.isPresent()) {
            existing.get().setLastOpenedAt(LocalDateTime.now());
            recentFileRepository.save(existing.get());
        } else {
            recentFileRepository.save(RecentFile.builder().userId(userId).file(file).build());
        }
    }

    public List<RecentFile> getRecentFiles(Long userId) {
        return recentFileRepository.findByUserIdOrderByLastOpenedAtDesc(userId);
    }

    public List<FileNode> searchFiles(Long userId, String query) {
        return fileRepository.searchFiles(userId, query);
    }
}
