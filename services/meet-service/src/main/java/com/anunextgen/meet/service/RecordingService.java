package com.anunextgen.meet.service;

import com.anunextgen.meet.entity.Meeting;
import com.anunextgen.meet.entity.Recording;
import com.anunextgen.meet.integration.StorageIntegrationService;
import com.anunextgen.meet.repository.MeetingRepository;
import com.anunextgen.meet.repository.RecordingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RecordingService {
    private final RecordingRepository recordingRepository;
    private final MeetingRepository meetingRepository;
    private final StorageIntegrationService storageIntegrationService;

    @Transactional
    public Recording finalizeRecording(Long meetingId, String storageKey, Long size, Long duration) {
        Meeting meeting = meetingRepository.findById(meetingId).orElseThrow();
        
        Recording.OwnerType ownerType = meeting.getWorkspaceId() != null 
            ? Recording.OwnerType.SHAREPOINT 
            : Recording.OwnerType.DRIVE;
            
        String ownerId = meeting.getWorkspaceId() != null 
            ? meeting.getWorkspaceId() 
            : meeting.getHostId();

        Recording recording = Recording.builder()
                .meetingId(meetingId)
                .storageKey(storageKey)
                .size(size)
                .duration(duration)
                .ownerType(ownerType)
                .ownerId(ownerId)
                .build();
                
        recording = recordingRepository.save(recording);

        // Cross-service registration
        if (ownerType == Recording.OwnerType.DRIVE) {
            storageIntegrationService.registerInDrive(ownerId, meeting.getTitle() + "_Recording.mp4", storageKey);
        } else {
            storageIntegrationService.registerInSharePoint(ownerId, meeting.getTitle() + "_Recording.mp4", storageKey);
        }

        return recording;
    }

    public List<Recording> getRecordings(Long meetingId) {
        return recordingRepository.findAllByMeetingId(meetingId);
    }
}
