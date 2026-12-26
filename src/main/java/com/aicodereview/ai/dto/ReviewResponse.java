package com.aicodereview.ai.dto;

import java.util.List;

public record ReviewResponse(
        String summary,
        String overallAssessment,
        List<ReviewFinding> findings
) {
}
