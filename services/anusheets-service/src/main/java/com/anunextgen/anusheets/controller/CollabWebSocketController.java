package com.anunextgen.anusheets.websocket;

import com.anunextgen.anusheets.dto.response.CollabPresenceResponse;
import com.anunextgen.anusheets.security.KeycloakPrincipal;
import com.anunextgen.anusheets.service.CollaborationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Controller;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.security.Principal;
import java.util.UUID;

@Controller
@RequiredArgsConstructor
@Slf4j
public class CollabWebSocketController {

    private final SimpMessagingTemplate messagingTemplate;
    private final CollaborationService collaborationService;

    @MessageMapping("/sheets/{id}/op")
    public void handleOperation(@DestinationVariable UUID id, @Payload CollabMessage msg, Principal principal) {
        // In a real app, we'd validate canWrite here
        // For now, relay to topic
        messagingTemplate.convertAndSend("/topic/sheets/" + id + "/ops", msg);
    }

    @MessageMapping("/sheets/{id}/cursor")
    public void handleCursor(@DestinationVariable UUID id, @Payload CursorMessage msg, Principal principal) {
        messagingTemplate.convertAndSend("/topic/sheets/" + id + "/cursors", msg);
    }

    @EventListener
    public void onConnect(SessionConnectedEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        Principal principal = accessor.getUser();
        
        if (principal instanceof JwtAuthenticationToken jwtAuth) {
            KeycloakPrincipal kp = KeycloakPrincipal.from(jwtAuth.getToken());
            // We need the spreadsheetId. Usually passed in headers during connect or as a sub/pub later.
            // For simplicity, we'll assume it's provided in headers or we track active sheets.
            // Often, clients SEND an "attach" message after connecting.
            log.info("User {} connected to WebSocket", kp.name());
        }
    }

    @EventListener
    public void onDisconnect(SessionDisconnectEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        Principal principal = accessor.getUser();
        if (principal instanceof JwtAuthenticationToken jwtAuth) {
            KeycloakPrincipal kp = KeycloakPrincipal.from(jwtAuth.getToken());
            log.info("User {} disconnected from WebSocket", kp.name());
            // Here we would find which sheets they were in and remove presence
        }
    }
}
