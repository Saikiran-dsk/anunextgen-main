package com.anunextgen.anudocs.controller;

import com.anunextgen.anudocs.entity.Document;
import com.anunextgen.anudocs.repository.DocumentRepository;
import com.anunextgen.anudocs.service.MinioService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
@Slf4j
public class DocumentController {

    private final DocumentRepository documentRepository;
    private final MinioService minioService;

    @GetMapping
    public List<Document> getAllDocuments(@AuthenticationPrincipal Jwt jwt) {
        String owner = jwt.getSubject();
        return documentRepository.findAllByOwner(owner);
    }

    @PostMapping
    public Document createDocument(@RequestBody Map<String, String> payload, @AuthenticationPrincipal Jwt jwt) {
        String title = payload.getOrDefault("title", "Untitled Document");
        String owner = jwt.getSubject();

        Document doc = Document.builder()
                .title(title)
                .owner(owner)
                .type("pad")
                .build();

        return documentRepository.save(doc);
    }

    @GetMapping("/{id}")
    public Document getDocument(@PathVariable String id, @AuthenticationPrincipal Jwt jwt) {
        Document doc = documentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document not found"));
        
        if (!doc.getOwner().equals(jwt.getSubject())) {
            throw new RuntimeException("Unauthorized");
        }
        return doc;
    }

    @PutMapping("/{id}/content")
    public ResponseEntity<Void> uploadContent(@PathVariable String id, @RequestBody Map<String, String> payload, @AuthenticationPrincipal Jwt jwt) {
        Document doc = documentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        if (!doc.getOwner().equals(jwt.getSubject())) {
            throw new RuntimeException("Unauthorized");
        }

        String content = payload.get("content");
        if (content == null) {
            return ResponseEntity.badRequest().build();
        }

        String objectName = "docs/" + id + ".json";
        InputStream inputStream = new ByteArrayInputStream(content.getBytes());
        minioService.uploadFile(objectName, inputStream, "application/json");

        doc.setContentUrl(objectName);
        documentRepository.save(doc);

        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/content")
    public ResponseEntity<InputStreamResource> downloadContent(@PathVariable String id, @AuthenticationPrincipal Jwt jwt) {
        Document doc = documentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        if (!doc.getOwner().equals(jwt.getSubject())) {
            throw new RuntimeException("Unauthorized");
        }

        if (doc.getContentUrl() == null) {
            return ResponseEntity.notFound().build();
        }

        InputStream inputStream = minioService.downloadFile(doc.getContentUrl());
        return ResponseEntity.ok()
                .contentType(MediaType.TEXT_HTML)
                .body(new InputStreamResource(inputStream));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDocument(@PathVariable String id, @AuthenticationPrincipal Jwt jwt) {
        Document doc = documentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        if (!doc.getOwner().equals(jwt.getSubject())) {
            throw new RuntimeException("Unauthorized");
        }

        if (doc.getContentUrl() != null) {
            minioService.deleteFile(doc.getContentUrl());
        }
        documentRepository.delete(doc);

        return ResponseEntity.noContent().build();
    }
}
