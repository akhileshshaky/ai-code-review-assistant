
package com.aicodereview.controller;

import com.aicodereview.dto.ProjectResponse;
import com.aicodereview.service.ProjectService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public ResponseEntity<List<ProjectResponse>> getProjects(
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                projectService.getUserProjects(authentication.getName())
        );
    }

    @GetMapping("/{projectId}")
    public ResponseEntity<ProjectResponse> getProject(
            @PathVariable String projectId,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                projectService.getProject(
                        projectId,
                        authentication.getName()
                )
        );
    }

    @DeleteMapping("/{projectId}")
    public ResponseEntity<Map<String, String>> deleteProject(
            @PathVariable String projectId,
            Authentication authentication
    ) {
        projectService.deleteProject(
                projectId,
                authentication.getName()
        );

        return ResponseEntity.ok(
                Map.of("message", "Project deleted successfully.")
        );
    }
}
