package com.anunextgen.anusheets.websocket;

public record CollabMessage(
    String type,        // OP, SELECTION, etc.
    Object payload,     // Univer operation JSON
    String userId,
    String timestamp
) {}
