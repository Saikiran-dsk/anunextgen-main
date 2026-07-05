package com.anunextgen.editor.controller;

import com.anunextgen.editor.entity.FileNode;
import com.anunextgen.editor.entity.RecentFile;
import com.anunextgen.editor.service.FileService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class FileController {
    private final FileService fileService;

    @GetMapping
    public List<FileNode> getFiles(@RequestParam Long userId) {
        return fileService.getFiles(userId);
    }

    @GetMapping("/{id}")
    public FileNode getFile(@PathVariable String id) {
        return fileService.getFile(id).orElseThrow();
    }

    @PostMapping
    public FileNode createFile(@RequestBody FileNode file) {
        return fileService.saveFile(file);
    }

    @PutMapping("/{id}")
    public FileNode updateFile(@PathVariable String id, @RequestBody FileNode file) {
        file.setId(id);
        return fileService.saveFile(file);
    }

    @DeleteMapping("/{id}")
    public void deleteFile(@PathVariable String id) {
        fileService.deleteFile(id);
    }

    @PostMapping("/{id}/duplicate")
    public FileNode duplicateFile(@PathVariable String id) {
        return fileService.duplicateFile(id);
    }

    @GetMapping("/recent")
    public List<RecentFile> getRecentFiles(@RequestParam Long userId) {
        return fileService.getRecentFiles(userId);
    }

    @GetMapping("/search")
    public List<FileNode> searchFiles(@RequestParam Long userId, @RequestParam String q) {
        return fileService.searchFiles(userId, q);
    }
}
