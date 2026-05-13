package com.alas.backend.repository;

import com.alas.backend.model.ExpertReviewScenario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface ExpertReviewScenarioRepository extends JpaRepository<ExpertReviewScenario, Long> {
    List<ExpertReviewScenario> findByExpertReview_Id(Long expertReviewId);

    @Modifying
    @Transactional
    @Query("DELETE FROM ExpertReviewScenario ers WHERE ers.expertReview.id = :expertReviewId")
    void deleteByExpertReview_Id(@Param("expertReviewId") Long expertReviewId);
}