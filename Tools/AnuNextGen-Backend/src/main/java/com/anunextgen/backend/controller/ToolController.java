package com.anunextgen.backend.controller;

import com.anunextgen.backend.service.ToolService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tools")
@CrossOrigin(origins = "http://localhost:5173")
public class ToolController {

    @Autowired
    private ToolService toolService;

    @Autowired
    private com.anunextgen.backend.service.AuditService auditService; // Inject AuditService

    @PostMapping("/execute/{toolName}")
    public ResponseEntity<String> executeTool(@PathVariable String toolName, @RequestBody String input) {
        String result = toolService.executeTool(toolName, input);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/audit")
    public ResponseEntity<Void> logAudit(@RequestBody java.util.Map<String, Object> payload) {
        String toolName = (String) payload.get("toolName");
        String user = (String) payload.get("user");
        Integer inputSize = (Integer) payload.get("inputSize");
        
        auditService.logExecution(toolName, user, inputSize != null ? inputSize : 0);
        return ResponseEntity.ok().build();
    }
}
