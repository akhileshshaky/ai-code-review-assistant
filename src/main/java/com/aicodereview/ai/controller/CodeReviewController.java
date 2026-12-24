
package com.aicodereview.ai.controller;

import com.aicodereview.ai.OllamaService;
import com.aicodereview.ai.dto.ReviewResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
public class CodeReviewController {

    private final OllamaService ollamaService;

    public CodeReviewController(OllamaService ollamaService) {
        this.ollamaService = ollamaService;
    }

    @PostMapping("/analyze")
    public ResponseEntity<?> analyzeCode(
            @RequestBody Map<String, String> request) {

        String code = request.get("code");

        if (code == null || code.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Code cannot be empty."));
        }

        ReviewResponse review = ollamaService.reviewCode(code);

        return ResponseEntity.ok(review);
    }
}
