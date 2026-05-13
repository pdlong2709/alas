package com.alas.backend.repository;

import com.alas.backend.model.ScenarioLegalReference;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ScenarioLegalReferenceRepository extends JpaRepository<ScenarioLegalReference, Long> {

    List<ScenarioLegalReference> findByScenario_Id(Long scenarioId);

    @Query("""
                SELECT COUNT(s) > 0
                FROM ScenarioLegalReference s
                WHERE s.scenario.id = :scenarioId
                AND s.document.id = :documentId
                AND ((s.article.id = :articleId) OR (s.article.id IS NULL AND :articleId IS NULL))
                AND ((s.clause.id = :clauseId) OR (s.clause.id IS NULL AND :clauseId IS NULL))
            """)
    boolean existsByScenario_IdAndDocument_IdAndChapter_IdAndSection_IdAndArticle_IdAndClause_Id(
            Long scenarioId,
            Long documentId,
            Long articleId,
            Long clauseId
    );
}
