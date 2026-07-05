package com.anunextgen.chat.controller;

import com.anunextgen.chat.entity.Channel;
import com.anunextgen.chat.entity.Message;
import com.anunextgen.chat.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ChatController {
    private final ChatService chatService;

    @PostMapping("/channels")
    public Channel createChannel(@RequestBody Map<String, Object> payload) {
        return chatService.createChannel(
                Long.valueOf(payload.get("workspaceId").toString()),
                (String) payload.get("name"),
                (boolean) payload.getOrDefault("isPrivate", false)
        );
    }

    @GetMapping("/workspaces/{workspaceId}/channels")
    public List<Channel> listChannels(@PathVariable Long workspaceId) {
        return chatService.getWorkspaceChannels(workspaceId);
    }

    @GetMapping("/channels/{channelId}/messages")
    public List<Message> listMessages(@PathVariable Long channelId) {
        return chatService.getChannelMessages(channelId);
    }

    @GetMapping("/messages/{messageId}/thread")
    public List<Message> listThreadMessages(@PathVariable Long messageId) {
        return chatService.getThreadMessages(messageId);
    }
}
