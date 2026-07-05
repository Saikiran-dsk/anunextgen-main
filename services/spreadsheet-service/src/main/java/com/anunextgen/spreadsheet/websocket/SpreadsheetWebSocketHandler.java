package com.anunextgen.spreadsheet.websocket;

import com.anunextgen.spreadsheet.dto.CellUpdateDTO;
import com.anunextgen.spreadsheet.service.SpreadsheetService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
@RequiredArgsConstructor
public class SpreadsheetWebSocketHandler extends TextWebSocketHandler {

    private final SpreadsheetService spreadsheetService;
    private final ObjectMapper objectMapper;
    private final Map<String, Set<WebSocketSession>> spreadsheetSessions = new ConcurrentHashMap<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        String spreadsheetId = getSpreadsheetId(session);
        spreadsheetSessions.computeIfAbsent(spreadsheetId, k -> ConcurrentHashMap.newKeySet()).add(session);
        log.info("New connection for spreadsheet: {}", spreadsheetId);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        String spreadsheetId = getSpreadsheetId(session);
        CellUpdateDTO update = objectMapper.readValue(message.getPayload(), CellUpdateDTO.class);

        // Process update with LWW logic
        boolean updated = spreadsheetService.updateCell(update);

        if (updated) {
            // Broadcast to others
            broadcast(spreadsheetId, session, message);
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, org.springframework.web.socket.CloseStatus status) throws Exception {
        String spreadsheetId = getSpreadsheetId(session);
        Set<WebSocketSession> sessions = spreadsheetSessions.get(spreadsheetId);
        if (sessions != null) {
            sessions.remove(session);
        }
    }

    private void broadcast(String spreadsheetId, WebSocketSession sender, TextMessage message) {
        Set<WebSocketSession> sessions = spreadsheetSessions.get(spreadsheetId);
        if (sessions != null) {
            for (WebSocketSession session : sessions) {
                if (session.isOpen() && !session.getId().equals(sender.getId())) {
                    try {
                        session.sendMessage(message);
                    } catch (IOException e) {
                        log.error("Failed to broadcast message", e);
                    }
                }
            }
        }
    }

    private String getSpreadsheetId(WebSocketSession session) {
        String path = session.getUri().getPath();
        return path.substring(path.lastIndexOf('/') + 1);
    }
}
