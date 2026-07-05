package com.anunextgen.sharepoint.service;

import com.anunextgen.sharepoint.entity.*;
import com.anunextgen.sharepoint.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SharePointService {
    private final WorkspaceRepository workspaceRepository;
    private final WorkspaceMemberRepository workspaceMemberRepository;
    private final LibraryRepository libraryRepository;
    private final DocumentRepository documentRepository;
    private final DocumentVersionRepository documentVersionRepository;
    private final DocumentCommentRepository documentCommentRepository;

    public Workspace createWorkspace(String name, String ownerId) {
        Workspace ws = Workspace.builder().name(name).ownerId(ownerId).build();
        ws = workspaceRepository.save(ws);
        
        WorkspaceMember member = WorkspaceMember.builder()
                .workspaceId(ws.getId())
                .userId(ownerId)
                .role("ADMIN")
                .build();
        workspaceMemberRepository.save(member);
        
        return ws;
    }

    public List<Workspace> getUserWorkspaces(String userId) {
        List<WorkspaceMember> memberships = workspaceMemberRepository.findAllByUserId(userId);
        return memberships.stream()
                .map(m -> workspaceRepository.findById(m.getWorkspaceId()).orElse(null))
                .filter(ws -> ws != null)
                .collect(Collectors.toList());
    }

    public Library createLibrary(Long workspaceId, String name) {
        Library lib = Library.builder().workspaceId(workspaceId).name(name).build();
        return libraryRepository.save(lib);
    }

    public List<Library> getLibraries(Long workspaceId) {
        return libraryRepository.findAllByWorkspaceId(workspaceId);
    }

    @Transactional
    public Document uploadDocument(Long libraryId, String name, String storageKey) {
        Document doc = Document.builder()
                .libraryId(libraryId)
                .name(name)
                .storageKey(storageKey)
                .build();
        doc = documentRepository.save(doc);
        
        createVersion(doc.getId(), storageKey);
        
        return doc;
    }

    @Transactional
    public void createVersion(Long documentId, String storageKey) {
        List<DocumentVersion> versions = documentVersionRepository.findAllByDocumentIdOrderByVersionDesc(documentId);
        int nextVersion = versions.isEmpty() ? 1 : versions.get(0).getVersion() + 1;
        
        DocumentVersion version = DocumentVersion.builder()
                .documentId(documentId)
                .version(nextVersion)
                .storageKey(storageKey)
                .build();
        documentVersionRepository.save(version);
        
        Document doc = documentRepository.findById(documentId).orElseThrow();
        doc.setStorageKey(storageKey);
        documentRepository.save(doc);
    }

    public List<Document> getDocuments(Long libraryId) {
        return documentRepository.findAllByLibraryId(libraryId);
    }

    public List<DocumentVersion> getVersions(Long documentId) {
        return documentVersionRepository.findAllByDocumentIdOrderByVersionDesc(documentId);
    }

    public void addComment(Long documentId, String userId, String text) {
        DocumentComment comment = DocumentComment.builder()
                .documentId(documentId)
                .userId(userId)
                .comment(text)
                .build();
        documentCommentRepository.save(comment);
    }

    public List<DocumentComment> getComments(Long documentId) {
        return documentCommentRepository.findAllByDocumentIdOrderByCreatedAtDesc(documentId);
    }
}
