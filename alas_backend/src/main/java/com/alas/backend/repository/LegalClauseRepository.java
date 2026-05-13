package com.alas.backend.repository;

import com.alas.backend.common.enums.DocumentStatus;
import com.alas.backend.model.LegalArticle;
import com.alas.backend.model.LegalClause;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LegalClauseRepository extends JpaRepository<LegalClause, Long> {
    List<LegalClause> findLegalClausesByArticle_Id(Long articleId);

    @Query("""
            SELECT c FROM LegalClause c
            WHERE c.syncedToPinecone = false
            AND c.article.section.chapter.document.status = :status
            """)
    List<LegalClause> findClausesNotSyncedToPinecone(@Param("status") DocumentStatus status);

    List<LegalClause> findByArticle_IdOrderByClauseNumberAsc(Long articleId);

    // Lấy document của clause
    @Query("SELECT c.article.section.chapter.document.id FROM LegalClause c WHERE c.id = :clauseId")
    Long findDocumentIdByClauseId(@Param("clauseId") Long clauseId);

    @Query("""
                SELECT c FROM LegalClause c
                JOIN FETCH c.article a
                JOIN FETCH a.section s
                JOIN FETCH s.chapter ch
                JOIN FETCH ch.document d
                WHERE c.id IN :ids
            """)
    List<LegalClause> findAllByIdWithDocument(@Param("ids") List<Long> ids);

    Optional<LegalClause> findByArticle_IdAndClauseNumber(Long articleId, String clauseNumber);

    @Query("SELECT c FROM LegalClause c WHERE c.article.id = :articleId AND c.clauseNumber LIKE CONCAT(:clauseNumber, '.%') ORDER BY c.clauseNumber ASC")
    List<LegalClause> findPointsByParentClauseNumber(@Param("articleId") Long articleId, @Param("clauseNumber") String clauseNumber);

    List<LegalClause> findByArticle_Section_Chapter_DocumentId(Long articleSectionChapterDocumentId);
}
