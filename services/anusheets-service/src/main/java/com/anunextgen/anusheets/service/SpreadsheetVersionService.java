package com.anunextgen.anusheets.service;

import com.anunextgen.anusheets.domain.spreadsheet.Spreadsheet;
import com.anunextgen.anusheets.domain.spreadsheet.SpreadsheetVersion;
import com.anunextgen.anusheets.exception.SpreadsheetNotFoundException;
import com.anunextgen.anusheets.mapper.VersionMapper;
import com.anunextgen.anusheets.repository.SpreadsheetRepository;
import com.anunextgen.anusheets.repository.SpreadsheetVersionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SpreadsheetVersionService {

    private final SpreadsheetVersionRepository versionRepository;
    private final SpreadsheetRepository spreadsheetRepository;
    private final VersionMapper versionMapper;

    @Value("${anusheets.version.max-auto-versions:50}")
    private int maxAutoVersions;

    @Transactional
    public void autoSnapshot(Spreadsheet spreadsheet) {
        long autoCount = versionRepository.countBySpreadsheetIdAndTenantIdAndIsAutoTrue(
                spreadsheet.getId(), spreadsheet.getTenantId());

        if (autoCount >= maxAutoVersions) {
            versionRepository.findFirstBySpreadsheetIdAndTenantIdAndIsAutoTrueOrderBySavedAtAsc(
                    spreadsheet.getId(), spreadsheet.getTenantId())
                .ifPresent(versionRepository::delete);
        }

        int versionNumber = versionRepository.findBySpreadsheetIdAndTenantIdOrderByVersionNumberDesc(
                spreadsheet.getId(), spreadsheet.getTenantId())
                .stream()
                .findFirst()
                .map(v -> v.getVersionNumber() + 1)
                .orElse(1);

        SpreadsheetVersion version = SpreadsheetVersion.builder()
                .spreadsheetId(spreadsheet.getId())
                .tenantId(spreadsheet.getTenantId())
                .univerData(spreadsheet.getUniverData())
                .versionNumber(versionNumber)
                .savedBy(spreadsheet.getUpdatedBy() != null ? spreadsheet.getUpdatedBy() : spreadsheet.getCreatedBy())
                .label("Auto-save")
                .isAuto(true)
                .build();

        versionRepository.save(version);
    }

    @Transactional
    public SpreadsheetVersion manualSnapshot(UUID spreadsheetId, String userId, String label, String tenantId) {
        Spreadsheet spreadsheet = spreadsheetRepository.findByIdAndTenantIdAndIsDeletedFalse(spreadsheetId, tenantId)
                .orElseThrow(() -> new SpreadsheetNotFoundException("Spreadsheet not found"));

        int versionNumber = versionRepository.findBySpreadsheetIdAndTenantIdOrderByVersionNumberDesc(
                spreadsheetId, tenantId)
                .stream()
                .findFirst()
                .map(v -> v.getVersionNumber() + 1)
                .orElse(1);

        SpreadsheetVersion version = SpreadsheetVersion.builder()
                .spreadsheetId(spreadsheetId)
                .tenantId(tenantId)
                .univerData(spreadsheet.getUniverData())
                .versionNumber(versionNumber)
                .savedBy(userId)
                .label(label)
                .isAuto(false)
                .build();

        return versionRepository.save(version);
    }
}
