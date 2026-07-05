package com.anunextgen.meet.websocket;

import lombok.Data;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

@Controller
public class SignalingController {

    @MessageMapping("/meeting/{meetingId}/signal")
    @SendTo("/topic/meeting/{meetingId}")
    public SignalMessage handleSignal(@DestinationVariable String meetingId, @Payload SignalMessage message) {
        return message; // Relay candidate/offer/answer to other participants
    }

    @Data
    public static class SignalMessage {
        private String type;
        private String from;
        private Object data;
    }
}
