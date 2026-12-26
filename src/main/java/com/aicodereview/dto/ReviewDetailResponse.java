package com.aicodereview.dto;

import java.time.LocalDateTime;
import java.util.List;

public record ReviewDetailResponse(
        Long reviewId,
        String summary,
        String overallAssessment,
        String sourceCode,
        LocalDateTime createdAt,
        List<ReviewFindingResponse> findings
) {
}
