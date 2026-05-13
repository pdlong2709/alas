package com.alas.backend.repository;

import com.alas.backend.common.enums.ReviewStatus;
import com.alas.backend.model.ExpertReview;
import com.alas.backend.model.QueryMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public interface ExpertReviewRepository extends JpaRepository<ExpertReview, Long> {
    Page<ExpertReview> findByExpert_Id(Long expertId, Pageable pageable);

    Long countByExpert_Id(Long expertId);

    Long countByExpert_IdAndStatus(Long expertId, ReviewStatus status);

    @Query("""
       SELECT r FROM ExpertReview r
       WHERE r.expert.id = :expertId
       AND (:status IS NULL OR r.status = :status)
       AND (:fromDate IS NULL OR r.reviewedAt >= :fromDate)
       AND (:toDate IS NULL OR r.reviewedAt <= :toDate)
       """)
    Page<ExpertReview> filterReviews(
            Long expertId,
            ReviewStatus status,
            LocalDateTime fromDate,
            LocalDateTime toDate,
            Pageable pageable
    );

    ExpertReview findByQueryMessage_Id(Long queryMessageId);

    List<ExpertReview> findByQueryMessage(QueryMessage queryMessage);

    long countByExpertIdAndStatus(Long expertId, ReviewStatus status);
}
