package com.anunextgen.drive.controller;

import com.anunextgen.drive.entity.DriveFile;
import com.anunextgen.drive.entity.Folder;
import com.anunextgen.drive.service.DriveService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/drive")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class DriveController {
    private final DriveService driveService;

    @PostMapping("/files/upload")
    public DriveFile upload(@RequestBody Map<String, Object> payload) {
        return driveService.uploadFile(
                (String) payload.get("userId"),
                payload.get("folderId") != null ? Long.valueOf(payload.get("folderId").toString()) : null,
                (String) payload.get("name"),
                (String) payload.get("storageKey"),
                Long.valueOf(payload.get("size").toString()),
                (String) payload.get("mimeType")
        );
    }

    @PostMapping("/files/internal-upload")
    public DriveFile internalUpload(@RequestBody Map<String, Object> payload) {
        return driveService.uploadFile(
                (String) payload.get("userId"),
                null, 
                (String) payload.get("name"),
                (String) payload.get("storageKey"),
                0L,
                "video/mp4"
        );
    }

    @GetMapping("/files")
    public List<DriveFile> listFiles(@RequestParam String userId, @RequestParam(required = false) Long folderId) {
        return driveService.getFiles(userId, folderId);
    }

    @GetMapping("/folders")
    public List<Folder> listFolders(@RequestParam String userId, @RequestParam(required = false) Long parentId) {
        return driveService.getFolders(userId, parentId);
    }

    @PostMapping("/folders")
    public Folder createFolder(@RequestBody Map<String, Object> payload) {
        return driveService.createFolder(
                (String) payload.get("userId"),
                payload.get("parentId") != null ? Long.valueOf(payload.get("parentId").toString()) : null,
                (String) payload.get("name")
        );
    }

    @PatchMapping("/files/{id}/rename")
    public void renameFile(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        driveService.renameFile(id, payload.get("name"));
    }

    @DeleteMapping("/files/{id}")
    public void deleteFile(@PathVariable Long id) {
        driveService.deleteFile(id);
    }

    @PatchMapping("/files/{id}/move")
    public void moveFile(@PathVariable Long id, @RequestBody Map<String, Object> payload) {
        driveService.moveFile(id, Long.valueOf(payload.get("targetFolderId").toString()));
    }
}
