
package com.aicodereview.service;

import com.aicodereview.ai.dto.ReviewFinding;
import com.aicodereview.ai.dto.ReviewResponse;
import com.aicodereview.entity.CodeReviewFinding;
import com.aicodereview.entity.CodeReviewRecord;
import com.aicodereview.entity.Project;
import com.aicodereview.entity.User;
import com.aicodereview.repository.CodeReviewRecordRepository;
import com.aicodereview.repository.ProjectRepository;
import com.aicodereview.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CodeReviewPersistenceService {

    private final CodeReviewRecordRepository reviewRepository;
    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;

    public CodeReviewPersistenceService(
            CodeReviewRecordRepository reviewRepository,
            UserRepository userRepository,
            ProjectRepository projectRepository
    ) {
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
        this.projectRepository = projectRepository;
    }

    // Existing manual code review persistence
    @Transactional
    public void saveReview(
            String userEmail,
            String sourceCode,
            ReviewResponse response
    ) {
        User user = findUser(userEmail);

        CodeReviewRecord review = new CodeReviewRecord();

        review.setUser(user);
        review.setSourceCode(sourceCode);

        populateReview(review, response);

        reviewRepository.save(review);
    }

    // Repository-level review persistence
    @Transactional
    public void saveProjectReview(
            String userEmail,
            String projectId,
            String sourceCode,
            ReviewResponse response
    ) {
        User user = findUser(userEmail);

        Project project = projectRepository
                .findByProjectIdAndUser_Id(
                        projectId,
                        user.getId()
                )
                .orElseThrow(() -> new IllegalArgumentException(
                        "Project not found."
                ));

        CodeReviewRecord review = new CodeReviewRecord();

        review.setUser(user);
        review.setProject(project);
        review.setSourceCode(sourceCode);

        populateReview(review, response);

        reviewRepository.save(review);
    }

    private User findUser(String userEmail) {
        return userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Authenticated user not found."
                ));
    }

    private void populateReview(
            CodeReviewRecord review,
            ReviewResponse response
    ) {
        review.setSummary(response.summary());

        review.setOverallAssessment(
                response.overallAssessment()
        );

        if (response.findings() == null) {
            return;
        }

        for (ReviewFinding finding : response.findings()) {

            if (finding == null) {
                continue;
            }

            CodeReviewFinding entity = new CodeReviewFinding();

            entity.setCategory(finding.category());
            entity.setSeverity(finding.severity());
            entity.setTitle(finding.title());
            entity.setDescription(finding.description());
            entity.setSuggestedFix(finding.suggestedFix());
            entity.setCorrectedCode(finding.correctedCode());

            // File-level evidence mapping
            entity.setFilePath(finding.filePath());
            entity.setLineNumber(finding.lineNumber());
            entity.setEvidence(finding.evidence());

            review.addFinding(entity);
        }
    }
}
