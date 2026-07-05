package com.anunextgen.board.controller;

import com.anunextgen.board.dto.*;
import com.anunextgen.board.service.WhiteboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/whiteboards")
@RequiredArgsConstructor
public class WhiteboardController {

    private final WhiteboardService whiteboardService;

    @PostMapping
    public WhiteboardResponseDTO createBoard(@RequestBody WhiteboardRequestDTO request,
                                           @RequestHeader("X-Tenant-ID") String tenantId) {
        return whiteboardService.createBoard(request, tenantId);
    }

    @GetMapping
    public List<WhiteboardSummaryDTO> getBoards(@RequestHeader("X-Tenant-ID") String tenantId) {
        return whiteboardService.getBoards(tenantId);
    }

    @GetMapping("/{id}")
    public WhiteboardResponseDTO getBoard(@PathVariable String id,
                                         @RequestHeader("X-Tenant-ID") String tenantId) {
        return whiteboardService.getBoard(id, tenantId);
    }

    @PutMapping("/{id}")
    public WhiteboardResponseDTO updateBoard(@PathVariable String id,
                                            @RequestBody WhiteboardRequestDTO request,
                                            @RequestHeader("X-Tenant-ID") String tenantId) {
        return whiteboardService.updateBoard(id, request, tenantId);
    }

    @DeleteMapping("/{id}")
    public void deleteBoard(@PathVariable String id,
                           @RequestHeader("X-Tenant-ID") String tenantId) {
        whiteboardService.deleteBoard(id, tenantId);
    }

    @PatchMapping("/{id}/rename")
    public WhiteboardResponseDTO renameBoard(@PathVariable String id,
                                            @RequestBody Map<String, String> body,
                                            @RequestHeader("X-Tenant-ID") String tenantId) {
        return whiteboardService.renameBoard(id, body.get("name"), tenantId);
    }
}
