
package com.aicodereview.ai.controller;

import com.aicodereview.ai.OllamaService;
import com.aicodereview.ai.dto.ReviewResponse;
import com.aicodereview.service.CodeReviewPersistenceService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
public class CodeReviewController {

    private final OllamaService ollamaService;
    private final CodeReviewPersistenceService persistenceService;

    public CodeReviewController(
            OllamaService ollamaService,
            CodeReviewPersistenceService persistenceService) {

        this.ollamaService = ollamaService;
        this.persistenceService = persistenceService;
    }

    @PostMapping("/analyze")
    public ResponseEntity<?> analyzeCode(
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        String code = request.get("code");

        if (code == null || code.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Code cannot be empty."));
        }

        ReviewResponse review = ollamaService.reviewCode(code);

        persistenceService.saveReview(
                authentication.getName(),
                code,
                review
        );

        return ResponseEntity.ok(review);
    }
}
