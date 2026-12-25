package com.aicodereview.repository;

import com.aicodereview.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, String> {

    long countByUser_Id(Long userId);

    List<Project> findAllByUser_IdOrderByCreatedAtDesc(Long userId);

    Optional<Project> findByProjectIdAndUser_Id(
            String projectId,
            Long userId
    );
}
