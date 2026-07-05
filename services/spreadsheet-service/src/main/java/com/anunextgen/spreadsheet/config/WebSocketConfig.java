package com.anunextgen.spreadsheet.config;

import com.anunextgen.spreadsheet.websocket.SpreadsheetWebSocketHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketConfigurer {

    private final SpreadsheetWebSocketHandler spreadsheetWebSocketHandler;

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(spreadsheetWebSocketHandler, "/ws/spreadsheets/{spreadsheetId}")
                .setAllowedOrigins("*");
    }
}
