
package com.aicodereview.service;

import com.aicodereview.dto.ReviewDetailResponse;
import com.aicodereview.dto.ReviewFindingResponse;
import com.aicodereview.dto.ReviewHistoryResponse;
import com.aicodereview.entity.CodeReviewRecord;
import com.aicodereview.entity.User;
import com.aicodereview.repository.CodeReviewRecordRepository;
import com.aicodereview.repository.UserRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReviewHistoryService {

    private final CodeReviewRecordRepository reviewRepository;
    private final UserRepository userRepository;

    public ReviewHistoryService(
            CodeReviewRecordRepository reviewRepository,
            UserRepository userRepository
    ) {
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public Page<ReviewHistoryResponse> getReviewHistory(
            String userEmail,
            int page,
            int size
    ) {
        if (page < 0 || size < 1 || size > 50) {
            throw new IllegalArgumentException(
                    "Page must be non-negative and size must be between 1 and 50."
            );
        }

        User user = findUser(userEmail);

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        return reviewRepository
                .findAllByUser_Id(user.getId(), pageable)
                .map(this::toHistoryResponse);
    }

    @Transactional(readOnly = true)
    public ReviewDetailResponse getReviewDetails(
            Long reviewId,
            String userEmail
    ) {
        if (reviewId == null || reviewId < 1) {
            throw new IllegalArgumentException("Invalid review ID.");
        }

        User user = findUser(userEmail);

        CodeReviewRecord review = reviewRepository
                .findByIdAndUser_Id(reviewId, user.getId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Review not found.")
                );

        var findings = review.getFindings()
                .stream()
                .map(finding -> new ReviewFindingResponse(
                        finding.getId(),
                        finding.getCategory(),
                        finding.getSeverity(),
                        finding.getTitle(),
                        finding.getDescription(),
                        finding.getSuggestedFix(),
                        finding.getCorrectedCode(),
                        finding.getFilePath(),
                        finding.getLineNumber(),
                        finding.getEvidence()
                ))
                .toList();

        return new ReviewDetailResponse(
                review.getId(),
                review.getSummary(),
                review.getOverallAssessment(),
                review.getSourceCode(),
                review.getCreatedAt(),
                findings
        );
    }

    private ReviewHistoryResponse toHistoryResponse(
            CodeReviewRecord review
    ) {
        return new ReviewHistoryResponse(
                review.getId(),
                review.getSummary(),
                review.getOverallAssessment(),
                review.getFindings().size(),
                review.getCreatedAt()
        );
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found.")
                );
    }
}
