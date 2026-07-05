package com.anunextgen.drive.service;

import com.anunextgen.drive.entity.DriveFile;
import com.anunextgen.drive.entity.Folder;
import com.anunextgen.drive.repository.FileRepository;
import com.anunextgen.drive.repository.FolderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DriveService {
    private final FileRepository fileRepository;
    private final FolderRepository folderRepository;

    public DriveFile uploadFile(String userId, Long folderId, String name, String storageKey, Long size, String mimeType) {
        String finalName = generateUniqueFileName(userId, folderId, name);
        DriveFile file = DriveFile.builder()
                .userId(userId)
                .folderId(folderId)
                .name(finalName)
                .storageKey(storageKey)
                .size(size)
                .mimeType(mimeType)
                .build();
        return fileRepository.save(file);
    }

    private String generateUniqueFileName(String userId, Long folderId, String baseName) {
        if (!fileRepository.existsByUserIdAndFolderIdAndName(userId, folderId, baseName)) {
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
            if (!fileRepository.existsByUserIdAndFolderIdAndName(userId, folderId, newName)) {
                return newName;
            }
            i++;
        }
    }

    public List<DriveFile> getFiles(String userId, Long folderId) {
        return fileRepository.findAllByUserIdAndFolderId(userId, folderId);
    }

    public List<Folder> getFolders(String userId, Long parentId) {
        return folderRepository.findAllByUserIdAndParentId(userId, parentId);
    }

    public Folder createFolder(String userId, Long parentId, String name) {
        Folder folder = Folder.builder()
                .userId(userId)
                .parentId(parentId)
                .name(name)
                .build();
        return folderRepository.save(folder);
    }

    @Transactional
    public void renameFile(Long id, String newName) {
        DriveFile file = fileRepository.findById(id).orElseThrow();
        file.setName(newName);
        fileRepository.save(file);
    }

    @Transactional
    public void deleteFile(Long id) {
        fileRepository.deleteById(id);
    }

    @Transactional
    public void moveFile(Long id, Long targetFolderId) {
        DriveFile file = fileRepository.findById(id).orElseThrow();
        file.setFolderId(targetFolderId);
        fileRepository.save(file);
    }
}
