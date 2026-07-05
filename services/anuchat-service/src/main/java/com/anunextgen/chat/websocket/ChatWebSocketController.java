package com.anunextgen.chat.websocket;

import com.anunextgen.chat.entity.Message;
import com.anunextgen.chat.service.ChatService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
public class ChatWebSocketController {
    private final ChatService chatService;

    @MessageMapping("/chat/{channelId}/send")
    @SendTo("/topic/chat/{channelId}")
    public Message handleMessage(@DestinationVariable Long channelId, @Payload ChatMessageRequest request) {
        return chatService.sendMessage(channelId, request.getSenderId(), request.getContent(), request.getParentMessageId());
    }

    @MessageMapping("/chat/{channelId}/typing")
    @SendTo("/topic/chat/{channelId}/typing")
    public TypingNotification handleTyping(@DestinationVariable Long channelId, @Payload TypingNotification notification) {
        return notification;
    }

    @Data
    public static class ChatMessageRequest {
        private String senderId;
        private String content;
        private Long parentMessageId;
    }

    @Data
    public static class TypingNotification {
        private String userId;
        private boolean isTyping;
    }
}
