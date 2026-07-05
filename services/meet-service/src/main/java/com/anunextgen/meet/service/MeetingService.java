package com.anunextgen.meet.service;

import com.anunextgen.meet.entity.Meeting;
import com.anunextgen.meet.entity.Participant;
import com.anunextgen.meet.repository.MeetingRepository;
import com.anunextgen.meet.repository.ParticipantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MeetingService {
    private final MeetingRepository meetingRepository;
    private final ParticipantRepository participantRepository;

    public Meeting createMeeting(String hostId, String title) {
        Meeting meeting = Meeting.builder()
                .hostId(hostId)
                .title(title)
                .status(Meeting.MeetingStatus.ACTIVE)
                .build();
        meeting = meetingRepository.save(meeting);
        
        joinMeeting(meeting.getId(), hostId, Participant.ParticipantRole.HOST);
        return meeting;
    }

    public void joinMeeting(Long meetingId, String userId, Participant.ParticipantRole role) {
        Participant participant = Participant.builder()
                .meetingId(meetingId)
                .userId(userId)
                .role(role)
                .build();
        participantRepository.save(participant);
    }

    public List<Meeting> getActiveMeetings() {
        return meetingRepository.findAll().stream()
                .filter(m -> m.getStatus() == Meeting.MeetingStatus.ACTIVE)
                .toList();
    }

    @Transactional
    public void endMeeting(Long meetingId) {
        Meeting meeting = meetingRepository.findById(meetingId).orElseThrow();
        meeting.setStatus(Meeting.MeetingStatus.ENDED);
        meetingRepository.save(meeting);
    }
}
