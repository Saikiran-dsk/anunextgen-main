package com.anunextgen.sharepoint.controller;

import com.anunextgen.sharepoint.entity.*;
import com.anunextgen.sharepoint.service.SharePointService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/sharepoint")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SharePointController {
    private final SharePointService sharePointService;

    @PostMapping("/workspaces")
    public Workspace createWorkspace(@RequestBody Map<String, String> payload) {
        return sharePointService.createWorkspace(payload.get("name"), payload.get("ownerId"));
    }

    @GetMapping("/workspaces")
    public List<Workspace> listWorkspaces(@RequestParam String userId) {
        return sharePointService.getUserWorkspaces(userId);
    }

    @PostMapping("/libraries")
    public Library createLibrary(@RequestBody Map<String, Object> payload) {
        return sharePointService.createLibrary(
                Long.valueOf(payload.get("workspaceId").toString()),
                (String) payload.get("name")
        );
    }

    @GetMapping("/workspaces/{id}/libraries")
    public List<Library> listLibraries(@PathVariable Long id) {
        return sharePointService.getLibraries(id);
    }

    @PostMapping("/documents/internal-upload")
    public Document internalUpload(@RequestBody Map<String, Object> payload) {
        // Logic to find or create a 'Meetings' library could be added in service
        return sharePointService.uploadDocument(
                1L, // Default library for demo
                (String) payload.get("name"),
                (String) payload.get("storageKey")
        );
    }

    @PostMapping("/documents/upload")
    public Document uploadDocument(@RequestBody Map<String, Object> payload) {
        return sharePointService.uploadDocument(
                Long.valueOf(payload.get("libraryId").toString()),
                (String) payload.get("name"),
                (String) payload.get("storageKey")
        );
    }

    @GetMapping("/libraries/{id}/documents")
    public List<Document> listDocuments(@PathVariable Long id) {
        return sharePointService.getDocuments(id);
    }

    @GetMapping("/documents/{id}/versions")
    public List<DocumentVersion> getVersions(@PathVariable Long id) {
        return sharePointService.getVersions(id);
    }

    @PostMapping("/documents/{id}/comments")
    public void addComment(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        sharePointService.addComment(id, payload.get("userId"), payload.get("comment"));
    }

    @GetMapping("/documents/{id}/comments")
    public List<DocumentComment> getComments(@PathVariable Long id) {
        return sharePointService.getComments(id);
    }
}
