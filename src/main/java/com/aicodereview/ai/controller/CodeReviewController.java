
package com.aicodereview.ai.controller;

import com.aicodereview.ai.OllamaService;
import com.aicodereview.ai.dto.ReviewResponse;
import com.aicodereview.dto.ReviewDetailResponse;
import com.aicodereview.dto.ReviewHistoryResponse;
import com.aicodereview.service.CodeReviewPersistenceService;
import com.aicodereview.service.ProjectSourceCodeService;
import com.aicodereview.service.ProjectSourceCodeService.ProjectSourceFile;
import com.aicodereview.service.ReviewHistoryService;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
public class CodeReviewController {

    private final OllamaService ollamaService;
    private final CodeReviewPersistenceService persistenceService;
    private final ReviewHistoryService reviewHistoryService;
    private final ProjectSourceCodeService projectSourceCodeService;

    public CodeReviewController(
            OllamaService ollamaService,
            CodeReviewPersistenceService persistenceService,
            ReviewHistoryService reviewHistoryService,
            ProjectSourceCodeService projectSourceCodeService
    ) {
        this.ollamaService = ollamaService;
        this.persistenceService = persistenceService;
        this.reviewHistoryService = reviewHistoryService;
        this.projectSourceCodeService = projectSourceCodeService;
    }

    // Existing manual code analysis
    @PostMapping("/analyze")
    public ResponseEntity<?> analyzeCode(
            @RequestBody Map<String, String> request,
            Authentication authentication
    ) {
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

    // New repository-level multi-file analysis
    @PostMapping("/projects/{projectId}/analyze")
    public ResponseEntity<?> analyzeProject(
            @PathVariable String projectId,
            Authentication authentication
    ) {
        if (projectId == null || projectId.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Project ID is required."));
        }

        String userEmail = authentication.getName();

        List<ProjectSourceFile> sourceFiles =
                projectSourceCodeService.getProjectSourceFiles(
                        projectId,
                        userEmail
                );

        ReviewResponse review =
                ollamaService.reviewProject(sourceFiles);

        StringBuilder combinedSource = new StringBuilder();

        for (ProjectSourceFile file : sourceFiles) {
            combinedSource
                    .append("\n\n// FILE: ")
                    .append(file.filePath())
                    .append("\n")
                    .append(file.content());
        }

        persistenceService.saveProjectReview(
                userEmail,
                projectId,
                combinedSource.toString(),
                review
        );

        return ResponseEntity.ok(review);
    }

    // Existing review history
    @GetMapping
    public ResponseEntity<Page<ReviewHistoryResponse>> getReviewHistory(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Page<ReviewHistoryResponse> reviews =
                reviewHistoryService.getReviewHistory(
                        authentication.getName(),
                        page,
                        size
                );

        return ResponseEntity.ok(reviews);
    }

    // Existing review details
    @GetMapping("/{reviewId}")
    public ResponseEntity<ReviewDetailResponse> getReviewDetails(
            @PathVariable Long reviewId,
            Authentication authentication
    ) {
        ReviewDetailResponse review =
                reviewHistoryService.getReviewDetails(
                        reviewId,
                        authentication.getName()
                );

        return ResponseEntity.ok(review);
    }
}
