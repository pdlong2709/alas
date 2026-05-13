package com.alas.backend.repository;

import com.alas.backend.model.AIAnswerCitation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AiAnswerCitationRepository extends JpaRepository<AIAnswerCitation, Long> {
    @Query("""
                SELECT c FROM AIAnswerCitation c
                LEFT JOIN FETCH c.legalArticle
                LEFT JOIN FETCH c.legalClause
                WHERE c.aiAnswer.id = :aiAnswerId
            """)
    List<AIAnswerCitation> findFullByAiAnswerId(Long aiAnswerId);

    void deleteByAiAnswerId(Long aiAnswerId);

    List<Long> findAiAnswerIdsByLegalArticleId(Long legalArticleId);

    @Query("SELECT DISTINCT c.aiAnswer.id FROM AIAnswerCitation c WHERE c.legalArticle.id IN :articleIds")
    List<Long> findAiAnswerIdsByLegalArticleIds(@Param("articleIds") List<Long> articleIds);
}
