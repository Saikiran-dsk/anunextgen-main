package com.anunextgen.slides.websocket;

import com.anunextgen.slides.service.SlidesService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.BinaryMessage;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.BinaryWebSocketHandler;

import java.io.IOException;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
@RequiredArgsConstructor
public class YjsWebSocketHandler extends BinaryWebSocketHandler {

    private final SlidesService slidesService;
    private final Map<String, Set<WebSocketSession>> presentationSessions = new ConcurrentHashMap<>();

    private static final int MESSAGE_SYNC = 0;

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        String presentationId = getPresentationId(session);
        presentationSessions.computeIfAbsent(presentationId, k -> ConcurrentHashMap.newKeySet()).add(session);
        log.info("Client connected to presentation {}: {}", presentationId, session.getId());
        
        byte[] state = slidesService.getPresentationState(Long.parseLong(presentationId));
        if (state != null && state.length > 0) {
            byte[] msg = new byte[state.length + 2];
            msg[0] = MESSAGE_SYNC;
            msg[1] = 1; // messageSyncStep2
            System.arraycopy(state, 0, msg, 2, state.length);
            session.sendMessage(new BinaryMessage(msg));
        }
    }

    @Override
    protected void handleBinaryMessage(WebSocketSession session, BinaryMessage message) throws Exception {
        String presentationId = getPresentationId(session);
        byte[] payload = message.getPayload().array();
        
        if (payload.length == 0) return;

        int messageType = payload[0] & 0xFF;
        
        if (messageType == MESSAGE_SYNC) {
            if (payload.length > 2 && payload[1] == 2) { // messageSyncUpdate
                byte[] update = new byte[payload.length - 2];
                System.arraycopy(payload, 2, update, 0, update.length);
                slidesService.updatePresentationState(Long.parseLong(presentationId), update);
            }
        }
        
        broadcast(presentationId, session, message);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        String presentationId = getPresentationId(session);
        Set<WebSocketSession> sessions = presentationSessions.get(presentationId);
        if (sessions != null) {
            sessions.remove(session);
        }
        log.info("Client disconnected from presentation {}: {}", presentationId, session.getId());
    }

    private void broadcast(String presentationId, WebSocketSession sender, BinaryMessage message) {
        Set<WebSocketSession> sessions = presentationSessions.get(presentationId);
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

    private String getPresentationId(WebSocketSession session) {
        String path = session.getUri().getPath();
        return path.substring(path.lastIndexOf('/') + 1);
    }
}
