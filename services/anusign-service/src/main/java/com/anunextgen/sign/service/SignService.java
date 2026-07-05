package com.anunextgen.sign.service;

import com.anunextgen.sign.entity.*;
import com.anunextgen.sign.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SignService {
    private final DocumentRepository documentRepository;
    private final SignerRepository signerRepository;
    private final SignatureFieldRepository fieldRepository;
    private final AuditLogRepository auditLogRepository;

    public SignDocument uploadDocument(String ownerId, String name, String storageKey) {
        SignDocument doc = SignDocument.builder()
                .ownerId(ownerId)
                .name(name)
                .storageKey(storageKey)
                .status(SignDocument.DocumentStatus.DRAFT)
                .build();
        doc = documentRepository.save(doc);
        logAction(doc.getId(), "UPLOAD", ownerId, "0.0.0.0");
        return doc;
    }

    public List<SignDocument> getDocuments(String ownerId) {
        return documentRepository.findAllByOwnerId(ownerId);
    }

    public SignatureField addField(Long docId, Integer page, Double x, Double y, Double w, Double h, String type, String email) {
        SignatureField field = SignatureField.builder()
                .documentId(docId)
                .pageNumber(page)
                .x(x).y(y).width(w).height(h)
                .fieldType(type).assignedSignerEmail(email)
                .build();
        return fieldRepository.save(field);
    }

    @Transactional
    public void sendForSigning(Long docId) {
        SignDocument doc = documentRepository.findById(docId).orElseThrow();
        doc.setStatus(SignDocument.DocumentStatus.SENT);
        documentRepository.save(doc);
        
        List<SignatureField> fields = fieldRepository.findAllByDocumentId(docId);
        fields.stream()
                .map(SignatureField::getAssignedSignerEmail)
                .distinct()
                .forEach(email -> {
                    Signer signer = Signer.builder()
                            .documentId(docId)
                            .email(email)
                            .status(Signer.SignerStatus.PENDING)
                            .build();
                    signerRepository.save(signer);
                });
        
        logAction(docId, "SENT", doc.getOwnerId(), "0.0.0.0");
    }

    public List<AuditLog> getAuditLogs(Long docId) {
        return auditLogRepository.findAllByDocumentIdOrderByTimestampDesc(docId);
    }

    private void logAction(Long docId, String action, String userId, String ip) {
        auditLogRepository.save(AuditLog.builder()
                .documentId(docId)
                .action(action)
                .userId(userId)
                .ipAddress(ip)
                .build());
    }
}
