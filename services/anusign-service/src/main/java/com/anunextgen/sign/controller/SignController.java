package com.anunextgen.sign.controller;

import com.anunextgen.sign.entity.*;
import com.anunextgen.sign.service.SignService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/sign/documents")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SignController {
    private final SignService signService;

    @PostMapping("/upload")
    public SignDocument upload(@RequestBody Map<String, String> payload) {
        return signService.uploadDocument(
                payload.get("ownerId"),
                payload.get("name"),
                payload.get("storageKey")
        );
    }

    @GetMapping
    public List<SignDocument> list(@RequestParam String ownerId) {
        return signService.getDocuments(ownerId);
    }

    @PostMapping("/{id}/fields")
    public SignatureField addField(@PathVariable Long id, @RequestBody Map<String, Object> payload) {
        return signService.addField(
                id,
                (Integer) payload.get("pageNumber"),
                Double.valueOf(payload.get("x").toString()),
                Double.valueOf(payload.get("y").toString()),
                Double.valueOf(payload.get("width").toString()),
                Double.valueOf(payload.get("height").toString()),
                (String) payload.get("fieldType"),
                (String) payload.get("assignedSignerEmail")
        );
    }

    @PostMapping("/{id}/send")
    public void send(@PathVariable Long id) {
        signService.sendForSigning(id);
    }

    @GetMapping("/{id}/audit")
    public List<AuditLog> getAudit(@PathVariable Long id) {
        return signService.getAuditLogs(id);
    }
}
