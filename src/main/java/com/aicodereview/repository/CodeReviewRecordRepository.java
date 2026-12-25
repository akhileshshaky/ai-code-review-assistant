
package com.aicodereview.repository;

import com.aicodereview.entity.CodeReviewRecord;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CodeReviewRecordRepository
        extends JpaRepository<CodeReviewRecord, Long> {

    long countByUser_Id(Long userId);
}
