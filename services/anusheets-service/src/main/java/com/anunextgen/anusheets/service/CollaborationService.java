package com.anunextgen.anusheets.service;

import com.anunextgen.anusheets.dto.response.CollabPresenceResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CollaborationService {

    private final StringRedisTemplate redisTemplate;
    
    private static final String PRESENCE_KEY_PREFIX = "sheets:collab:";
    private static final long PRESENCE_TTL_SECONDS = 30;

    public void trackPresence(UUID spreadsheetId, String userId, String name, String email, String color) {
        String baseKey = PRESENCE_KEY_PREFIX + spreadsheetId;
        String userKey = baseKey + ":user:" + userId;
        
        Map<String, String> userData = new HashMap<>();
        userData.put("name", name);
        userData.put("email", email);
        userData.put("color", color);
        userData.put("lastSeen", String.valueOf(System.currentTimeMillis()));

        redisTemplate.opsForHash().putAll(userKey, userData);
        redisTemplate.opsForSet().add(baseKey + ":users", userId);
        redisTemplate.expire(userKey, java.time.Duration.ofSeconds(PRESENCE_TTL_SECONDS));
    }

    public void removePresence(UUID spreadsheetId, String userId) {
        String baseKey = PRESENCE_KEY_PREFIX + spreadsheetId;
        redisTemplate.delete(baseKey + ":user:" + userId);
        redisTemplate.opsForSet().remove(baseKey + ":users", userId);
    }

    public List<CollabPresenceResponse> getActiveUsers(UUID spreadsheetId) {
        String baseKey = PRESENCE_KEY_PREFIX + spreadsheetId;
        Set<String> userIds = redisTemplate.opsForSet().members(baseKey + ":users");
        
        if (userIds == null) return Collections.emptyList();

        return userIds.stream()
            .map(uid -> {
                Map<Object, Object> data = redisTemplate.opsForHash().entries(baseKey + ":user:" + uid);
                if (data.isEmpty()) return null;
                return new CollabPresenceResponse(
                    uid,
                    (String) data.get("name"),
                    (String) data.get("email"),
                    (String) data.get("color")
                );
            })
            .filter(Objects::nonNull)
            .collect(Collectors.toList());
    }
}
