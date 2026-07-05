package com.anunextgen.backend.service.impl;

import com.anunextgen.backend.service.AuditService;
import com.anunextgen.backend.repository.AuditLogRepository;
import com.anunextgen.backend.model.AuditLog;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;

@Service
public class AuditServiceImpl implements AuditService {

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Override
    @Async
    public void logExecution(String toolName, String username, int inputLength) {
        AuditLog log = new AuditLog();
        log.setToolName(toolName);
        log.setUsername(username);
        log.setInputLength(inputLength);
        log.setTimestamp(LocalDateTime.now());
        auditLogRepository.save(log);
    }
}
