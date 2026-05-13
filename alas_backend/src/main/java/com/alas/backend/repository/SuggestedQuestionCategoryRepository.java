package com.alas.backend.repository;

import com.alas.backend.common.enums.SuggestedQuestionStatus;
import com.alas.backend.model.SuggestedQuestionCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SuggestedQuestionCategoryRepository extends JpaRepository<SuggestedQuestionCategory, Long> {
    List<SuggestedQuestionCategory> findByStatusOrderByIdAsc(SuggestedQuestionStatus status);

    Optional<SuggestedQuestionCategory> findByIdAndStatus(Long id, SuggestedQuestionStatus status);

    boolean existsByNameIgnoreCaseAndStatus(String name, SuggestedQuestionStatus status);

    boolean existsByNameIgnoreCaseAndIdNotAndStatus(String name, Long id, SuggestedQuestionStatus status);
}

