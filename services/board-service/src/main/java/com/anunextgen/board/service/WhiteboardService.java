package com.anunextgen.board.service;

import com.anunextgen.board.dto.*;
import com.anunextgen.board.entity.Whiteboard;
import com.anunextgen.board.repository.WhiteboardRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WhiteboardService {

    private final WhiteboardRepository whiteboardRepository;

    @Transactional
    public WhiteboardResponseDTO createBoard(WhiteboardRequestDTO request, String tenantId) {
        String uniqueName = generateUniqueName(request.getName(), tenantId);
        
        Whiteboard board = Whiteboard.builder()
                .name(uniqueName)
                .tenantId(tenantId)
                .dataJson(request.getDataJson() != null ? request.getDataJson() : "{\"elements\":[],\"viewport\":{\"x\":0,\"y\":0,\"zoom\":1}}")
                .build();

        board = whiteboardRepository.save(board);
        return mapToResponse(board);
    }

    public List<WhiteboardSummaryDTO> getBoards(String tenantId) {
        return whiteboardRepository.findAllByTenantIdOrderByUpdatedAtDesc(tenantId).stream()
                .map(board -> WhiteboardSummaryDTO.builder()
                        .id(board.getId())
                        .name(board.getName())
                        .updatedAt(board.getUpdatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    public WhiteboardResponseDTO getBoard(String id, String tenantId) {
        Whiteboard board = whiteboardRepository.findByIdAndTenantId(id, tenantId)
                .orElseThrow(() -> new RuntimeException("Board not found"));
        return mapToResponse(board);
    }

    @Transactional
    public WhiteboardResponseDTO updateBoard(String id, WhiteboardRequestDTO request, String tenantId) {
        Whiteboard board = whiteboardRepository.findByIdAndTenantId(id, tenantId)
                .orElseThrow(() -> new RuntimeException("Board not found"));

        if (request.getDataJson() != null) {
            board.setDataJson(request.getDataJson());
        }
        
        board = whiteboardRepository.save(board);
        return mapToResponse(board);
    }

    @Transactional
    public void deleteBoard(String id, String tenantId) {
        Whiteboard board = whiteboardRepository.findByIdAndTenantId(id, tenantId)
                .orElseThrow(() -> new RuntimeException("Board not found"));
        whiteboardRepository.delete(board);
    }

    @Transactional
    public WhiteboardResponseDTO renameBoard(String id, String newName, String tenantId) {
        Whiteboard board = whiteboardRepository.findByIdAndTenantId(id, tenantId)
                .orElseThrow(() -> new RuntimeException("Board not found"));
        
        String uniqueName = generateUniqueName(newName, tenantId);
        board.setName(uniqueName);
        
        board = whiteboardRepository.save(board);
        return mapToResponse(board);
    }

    private String generateUniqueName(String baseName, String tenantId) {
        List<String> existingNames = whiteboardRepository.findExistingNamesByPrefix(tenantId, baseName + "%");
        if (!existingNames.contains(baseName)) {
            return baseName;
        }

        Pattern pattern = Pattern.compile(Pattern.quote(baseName) + " \\((\\d+)\\)");
        int maxNum = 0;

        for (String name : existingNames) {
            Matcher matcher = pattern.matcher(name);
            if (matcher.matches()) {
                int num = Integer.parseInt(matcher.group(1));
                if (num > maxNum) {
                    maxNum = num;
                }
            }
        }

        return baseName + " (" + (maxNum + 1) + ")";
    }

    private WhiteboardResponseDTO mapToResponse(Whiteboard board) {
        return WhiteboardResponseDTO.builder()
                .id(board.getId())
                .name(board.getName())
                .dataJson(board.getDataJson())
                .createdAt(board.getCreatedAt())
                .updatedAt(board.getUpdatedAt())
                .build();
    }
}
