package com.anunextgen.chat.repository;

import com.anunextgen.chat.entity.Channel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChannelRepository extends JpaRepository<Channel, Long> {
    List<Channel> findAllByWorkspaceId(Long workspaceId);
}
