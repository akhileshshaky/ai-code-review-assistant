package com.aicodereview.service;

import com.aicodereview.dto.DashboardStatsResponse;
import com.aicodereview.entity.User;
import com.aicodereview.repository.CodeReviewFindingRepository;
import com.aicodereview.repository.CodeReviewRecordRepository;
import com.aicodereview.repository.ProjectRepository;
import com.aicodereview.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private final ProjectRepository projectRepository;
    private final CodeReviewRecordRepository reviewRepository;
    private final CodeReviewFindingRepository findingRepository;
    private final UserRepository userRepository;

    public DashboardService(
            ProjectRepository projectRepository,
            CodeReviewRecordRepository reviewRepository,
            CodeReviewFindingRepository findingRepository,
            UserRepository userRepository
    ) {
        this.projectRepository = projectRepository;
        this.reviewRepository = reviewRepository;
        this.findingRepository = findingRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getStats(String userEmail) {

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found.")
                );

        Long userId = user.getId();

        long totalProjects =
                projectRepository.countByUser_Id(userId);

        long completedReviews =
                reviewRepository.countByUser_Id(userId);

        long issuesDetected =
                findingRepository.countByReview_User_Id(userId);

        return new DashboardStatsResponse(
                totalProjects,
                completedReviews,
                issuesDetected
        );
    }
}
