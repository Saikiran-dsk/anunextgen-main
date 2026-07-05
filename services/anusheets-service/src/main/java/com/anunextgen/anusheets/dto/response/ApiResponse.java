package com.anunextgen.anusheets.dto.response;

import java.time.Instant;

public record ApiResponse<T>(
    boolean success, 
    String message, 
    T data, 
    Instant timestamp
) {
    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(true, "Success", data, Instant.now());
    }

    public static <T> ApiResponse<T> ok(String msg, T data) {
        return new ApiResponse<>(true, msg, data, Instant.now());
    }

    public static <T> ApiResponse<T> error(String msg) {
        return new ApiResponse<>(false, msg, null, Instant.now());
    }
}
