package com.aicodereview.repository;

import com.aicodereview.entity.CodeReviewFinding;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CodeReviewFindingRepository
        extends JpaRepository<CodeReviewFinding, Long> {

    long countByReview_User_Id(Long userId);
}
