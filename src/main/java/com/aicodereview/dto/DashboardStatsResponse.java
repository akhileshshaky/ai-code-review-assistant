package com.aicodereview.dto;

public record DashboardStatsResponse(
        long totalProjects,
        long completedReviews,
        long issuesDetected
) {
}
