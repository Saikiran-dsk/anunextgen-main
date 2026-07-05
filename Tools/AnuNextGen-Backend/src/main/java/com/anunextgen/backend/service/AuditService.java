package com.anunextgen.backend.service;

import com.anunextgen.backend.model.AuditLog;

public interface AuditService {
    void logExecution(String toolName, String username, int inputLength);
}
