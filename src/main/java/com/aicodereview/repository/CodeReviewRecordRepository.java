
package com.aicodereview.repository;

import com.aicodereview.entity.CodeReviewRecord;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CodeReviewRecordRepository
        extends JpaRepository<CodeReviewRecord, Long> {

    long countByUser_Id(Long userId);

    Page<CodeReviewRecord> findAllByUser_Id(
            Long userId,
            Pageable pageable
    );

    Optional<CodeReviewRecord> findByIdAndUser_Id(
            Long reviewId,
            Long userId
    );

    Page<CodeReviewRecord> findByUser_IdAndSummaryContainingIgnoreCase(
            Long userId,
            String summary,
            Pageable pageable
    );

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            UPDATE CodeReviewRecord review
            SET review.project = NULL
            WHERE review.project.projectId = :projectId
            """)
    int detachReviewsFromProject(
            @Param("projectId") String projectId
    );
}
