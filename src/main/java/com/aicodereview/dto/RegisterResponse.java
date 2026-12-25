package com.aicodereview.dto;

public record RegisterResponse(
        Long userId,
        String name,
        String email,
        String message
) {
}
