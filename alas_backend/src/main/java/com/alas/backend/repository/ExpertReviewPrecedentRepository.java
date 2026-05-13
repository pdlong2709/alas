package com.alas.backend.repository;

import com.alas.backend.model.ExpertReviewPrecedent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface ExpertReviewPrecedentRepository extends JpaRepository<ExpertReviewPrecedent, Long> {
    List<ExpertReviewPrecedent> findByExpertReview_Id(Long expertReviewId);

    @Modifying
    @Transactional
    @Query("DELETE FROM ExpertReviewPrecedent erp WHERE erp.expertReview.id = :expertReviewId")
    void deleteByExpertReview_Id(@Param("expertReviewId") Long expertReviewId);
}