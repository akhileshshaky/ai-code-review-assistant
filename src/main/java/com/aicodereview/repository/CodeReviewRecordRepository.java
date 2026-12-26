package com.aicodereview.repository;

import com.aicodereview.entity.CodeReviewRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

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
}
