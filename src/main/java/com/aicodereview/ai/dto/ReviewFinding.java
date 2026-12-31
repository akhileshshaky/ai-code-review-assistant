
package com.aicodereview.ai.dto;

public record ReviewFinding(
        String category,
        String severity,
        String title,
        String description,
        String suggestedFix,
        String correctedCode,
        String filePath,
        Integer lineNumber,
        String evidence
) {
}
