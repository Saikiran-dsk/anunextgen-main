package com.anunextgen.chat.service;

import com.anunextgen.chat.entity.Channel;
import com.anunextgen.chat.entity.Message;
import com.anunextgen.chat.repository.ChannelRepository;
import com.anunextgen.chat.repository.MessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatService {
    private final ChannelRepository channelRepository;
    private final MessageRepository messageRepository;

    public Channel createChannel(Long workspaceId, String name, boolean isPrivate) {
        Channel channel = Channel.builder()
                .workspaceId(workspaceId)
                .name(name)
                .isPrivate(isPrivate)
                .build();
        return channelRepository.save(channel);
    }

    public List<Channel> getWorkspaceChannels(Long workspaceId) {
        return channelRepository.findAllByWorkspaceId(workspaceId);
    }

    public Message sendMessage(Long channelId, String senderId, String content, Long parentMessageId) {
        Message message = Message.builder()
                .channelId(channelId)
                .senderId(senderId)
                .content(content)
                .parentMessageId(parentMessageId)
                .build();
        return messageRepository.save(message);
    }

    public List<Message> getChannelMessages(Long channelId) {
        return messageRepository.findAllByChannelIdOrderByCreatedAtAsc(channelId);
    }
    
    public List<Message> getThreadMessages(Long parentMessageId) {
        return messageRepository.findAllByParentMessageIdOrderByCreatedAtAsc(parentMessageId);
    }
}
