
package com.aicodereview.service;

import com.aicodereview.ai.dto.ReviewFinding;
import com.aicodereview.ai.dto.ReviewResponse;
import com.aicodereview.entity.CodeReviewFinding;
import com.aicodereview.entity.CodeReviewRecord;
import com.aicodereview.entity.User;
import com.aicodereview.repository.CodeReviewRecordRepository;
import com.aicodereview.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CodeReviewPersistenceService {

    private final CodeReviewRecordRepository reviewRepository;
    private final UserRepository userRepository;

    public CodeReviewPersistenceService(
            CodeReviewRecordRepository reviewRepository,
            UserRepository userRepository) {

        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void saveReview(
            String userEmail,
            String sourceCode,
            ReviewResponse response) {

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Authenticated user not found."
                ));

        CodeReviewRecord review = new CodeReviewRecord();

        review.setUser(user);
        review.setSourceCode(sourceCode);
        review.setSummary(response.summary());
        review.setOverallAssessment(
                response.overallAssessment()
        );

        if (response.findings() != null) {
            for (ReviewFinding finding : response.findings()) {

                if (finding == null) {
                    continue;
                }

                CodeReviewFinding entity =
                        new CodeReviewFinding();

                entity.setCategory(finding.category());
                entity.setSeverity(finding.severity());
                entity.setTitle(finding.title());
                entity.setDescription(finding.description());
                entity.setSuggestedFix(finding.suggestedFix());
                entity.setCorrectedCode(finding.correctedCode());

                review.addFinding(entity);
            }
        }

        reviewRepository.save(review);
    }
}
