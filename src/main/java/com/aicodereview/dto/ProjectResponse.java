
package com.aicodereview.dto;

import com.aicodereview.entity.Project;

import java.time.LocalDateTime;

public record ProjectResponse(
        String projectId,
        String projectName,
        String originalFilename,
        int javaFileCount,
        long extractedBytes,
        LocalDateTime createdAt
) {

    public static ProjectResponse from(Project project) {
        return new ProjectResponse(
                project.getProjectId(),
                project.getProjectName(),
                project.getOriginalFilename(),
                project.getJavaFileCount(),
                project.getExtractedBytes(),
                project.getCreatedAt()
        );
    }
}
