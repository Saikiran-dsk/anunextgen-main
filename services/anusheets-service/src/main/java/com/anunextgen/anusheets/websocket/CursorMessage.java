package com.anunextgen.anusheets.websocket;

public record CursorMessage(
    String userId,
    String name,
    String color,
    int rowIndex,
    int colIndex,
    String sheetId
) {}
