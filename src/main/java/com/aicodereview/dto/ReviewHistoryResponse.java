package com.aicodereview.dto;

import java.time.LocalDateTime;

public record ReviewHistoryResponse(
        Long reviewId,
        String summary,
        String overallAssessment,
        int findingCount,
        LocalDateTime createdAt
) {
}
