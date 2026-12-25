package com.aicodereview.upload.dto;

import java.util.List;

public record ProjectUploadResponse(
        String projectId,
        String originalFilename,
        int javaFileCount,
        long extractedBytes,
        List<String> javaFiles,
        String message
) {
}
