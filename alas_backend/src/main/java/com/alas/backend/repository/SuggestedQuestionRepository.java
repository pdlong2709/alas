package com.alas.backend.repository;

import com.alas.backend.common.enums.SuggestedQuestionStatus;
import com.alas.backend.model.SuggestedQuestion;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SuggestedQuestionRepository extends JpaRepository<SuggestedQuestion, Long> {
    List<SuggestedQuestion> findByStatusOrderByIdAsc(SuggestedQuestionStatus status);

    List<SuggestedQuestion> findByCategory_IdAndStatusOrderByIdAsc(Long categoryId, SuggestedQuestionStatus status);

    Optional<SuggestedQuestion> findByIdAndStatus(Long id, SuggestedQuestionStatus status);

    @Query(value = """
            SELECT sq.*
            FROM suggested_questions sq
            WHERE sq.status = :status
              AND MATCH(sq.question) AGAINST (:keyword IN NATURAL LANGUAGE MODE)
            ORDER BY MATCH(sq.question) AGAINST (:keyword IN NATURAL LANGUAGE MODE) DESC
            """, nativeQuery = true)
    List<SuggestedQuestion> searchByQuestionFullText(String keyword, String status, Pageable pageable);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            UPDATE SuggestedQuestion sq
            SET sq.status = :deletedStatus
            WHERE sq.category.id = :categoryId
              AND sq.status <> :deletedStatus
            """)
    int softDeleteByCategoryId(@Param("categoryId") Long categoryId,
                               @Param("deletedStatus") SuggestedQuestionStatus deletedStatus);
}

