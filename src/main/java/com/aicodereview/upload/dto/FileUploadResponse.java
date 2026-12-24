package com.aicodereview.upload.dto;

public record FileUploadResponse(
        String originalFilename,
        String storedFilename,
        long fileSize,
        String message
) {
}
