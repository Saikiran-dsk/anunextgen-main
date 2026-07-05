package com.anunextgen.spreadsheet.service;

import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AutosaveTask {

    private final SpreadsheetService spreadsheetService;

    @Scheduled(fixedRate = 30000) // Every 30 seconds
    public void persistSpreadsheetState() {
        spreadsheetService.persistBuffer();
    }
}
