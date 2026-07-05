package com.anunextgen.meet.integration;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class StorageIntegrationService {
    private final RestTemplate restTemplate = new RestTemplate();

    public void registerInDrive(String userId, String fileName, String storageKey) {
        String url = "http://localhost:8091/api/drive/files/internal-upload";
        restTemplate.postForObject(url, Map.of(
            "userId", userId,
            "name", fileName,
            "storageKey", storageKey,
            "type", "VIDEO"
        ), Object.class);
    }

    public void registerInSharePoint(String workspaceId, String fileName, String storageKey) {
        String url = "http://localhost:8092/api/sharepoint/documents/internal-upload";
        restTemplate.postForObject(url, Map.of(
            "workspaceId", workspaceId,
            "name", fileName,
            "storageKey", storageKey,
            "type", "VIDEO"
        ), Object.class);
    }
}
