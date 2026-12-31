
package com.aicodereview.service;

import com.aicodereview.dto.ProjectResponse;
import com.aicodereview.entity.Project;
import com.aicodereview.entity.User;
import com.aicodereview.repository.CodeReviewRecordRepository;
import com.aicodereview.repository.ProjectRepository;
import com.aicodereview.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.List;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final CodeReviewRecordRepository codeReviewRecordRepository;
    private final Path projectDirectory;

    public ProjectService(
            ProjectRepository projectRepository,
            UserRepository userRepository,
            CodeReviewRecordRepository codeReviewRecordRepository,
            @Value("${app.upload.project-dir:uploads/projects}")
            String projectDir
    ) {
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.codeReviewRecordRepository = codeReviewRecordRepository;

        this.projectDirectory = Path.of(projectDir)
                .toAbsolutePath()
                .normalize();
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> getUserProjects(String userEmail) {

        User user = findUser(userEmail);

        return projectRepository
                .findAllByUser_IdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(ProjectResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProjectResponse getProject(
            String projectId,
            String userEmail
    ) {
        User user = findUser(userEmail);

        Project project = projectRepository
                .findByProjectIdAndUser_Id(projectId, user.getId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found.")
                );

        return ProjectResponse.from(project);
    }

    @Transactional
    public void deleteProject(
            String projectId,
            String userEmail
    ) {
        User user = findUser(userEmail);

        Project project = projectRepository
                .findByProjectIdAndUser_Id(projectId, user.getId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found.")
                );

        Path storagePath = Path.of(project.getStoragePath())
                .toAbsolutePath()
                .normalize();

        if (storagePath.equals(projectDirectory)
                || !storagePath.startsWith(projectDirectory)) {
            throw new IllegalStateException(
                    "Invalid project storage location."
            );
        }

        // Preserve review history by removing its project association.
        codeReviewRecordRepository.detachReviewsFromProject(projectId);

        // Delete the project after linked reviews have been detached.
        projectRepository.delete(project);

        // Delete physical files only after the database transaction commits.
        TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {
                    @Override
                    public void afterCommit() {
                        deleteProjectFiles(storagePath);
                    }
                }
        );
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found.")
                );
    }

    private void deleteProjectFiles(Path directory) {

        if (!Files.exists(directory)) {
            return;
        }

        try (var paths = Files.walk(directory)) {
            paths.sorted(Comparator.reverseOrder())
                    .forEach(path -> {
                        try {
                            Files.deleteIfExists(path);
                        } catch (IOException exception) {
                            throw new ProjectStorageCleanupException(
                                    "Could not delete project storage.",
                                    exception
                            );
                        }
                    });
        } catch (IOException exception) {
            throw new ProjectStorageCleanupException(
                    "Could not access project storage.",
                    exception
            );
        }
    }

    private static class ProjectStorageCleanupException
            extends RuntimeException {

        ProjectStorageCleanupException(
                String message,
                Throwable cause
        ) {
            super(message, cause);
        }
    }
}
