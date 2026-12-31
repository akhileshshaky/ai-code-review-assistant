
package com.aicodereview.dto;

public record ReviewFindingResponse(
        Long findingId,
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
