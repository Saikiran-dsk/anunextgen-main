package com.anunextgen.anunote.config;

import com.anunextgen.anunote.repository.NoteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;

@Component
@RequiredArgsConstructor
@Slf4j
public class ScheduledTasks {

    private final NoteRepository noteRepository;

    @Scheduled(cron = "0 0 2 * * *")
    @Transactional
    public void hardDeleteOldSoftDeletedNotes() {
        OffsetDateTime cutoffDate = OffsetDateTime.now().minusDays(30);
        log.info("Running scheduled hard delete for notes deleted before: {}", cutoffDate);
        
        try {
            noteRepository.hardDeleteOldNotes(cutoffDate);
            log.info("Successfully completed hard delete of old soft-deleted notes");
        } catch (Exception e) {
            log.error("Error during scheduled hard delete of old notes", e);
        }
    }
}