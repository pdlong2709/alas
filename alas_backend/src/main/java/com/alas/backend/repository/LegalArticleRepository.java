package com.alas.backend.repository;

import com.alas.backend.common.enums.DocumentStatus;
import com.alas.backend.model.LegalArticle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LegalArticleRepository extends JpaRepository<LegalArticle, Long> {
    List<LegalArticle> findLegalArticlesBySection_Id(Long sectionId);

    LegalArticle findBySection_IdAndArticleNumber(Long sectionId, Integer articleNumber);

    LegalArticle findBySection_Chapter_Document_IdAndArticleNumber(
            Long documentId,
            Integer articleNumber
    );

    @Query("""
            SELECT a FROM LegalArticle a
            WHERE a.syncedToPinecone = false
            AND a.section.chapter.document.status = :status
            """)
    List<LegalArticle> findArticlesNotSyncedToPinecone(@Param("status") DocumentStatus status);

    List<LegalArticle> findAllByArticleNumber(Integer articleNumber);

    // Tìm tất cả articles thuộc 1 document
    @Query("SELECT a FROM LegalArticle a WHERE a.section.chapter.document.id = :documentId")
    List<LegalArticle> findAllByDocumentId(@Param("documentId") Long documentId);

    // Tìm articles cùng articleNumber nhưng thuộc các document khác nhau
    @Query("SELECT a FROM LegalArticle a WHERE a.articleNumber = :articleNumber AND a.section.chapter.document.id IN :documentIds")
    List<LegalArticle> findByArticleNumberAndDocumentIds(
            @Param("articleNumber") Integer articleNumber,
            @Param("documentIds") List<Long> documentIds);

    // Lấy document của article
    @Query("SELECT a.section.chapter.document.id FROM LegalArticle a WHERE a.id = :articleId")
    Long findDocumentIdByArticleId(@Param("articleId") Long articleId);

    List<LegalArticle> findBySection_IdOrderByArticleNumberAsc(Long sectionId);

    List<LegalArticle> findBySection_Chapter_IdOrderByArticleNumberAsc(Long sectionChapterId);

    List<LegalArticle> findBySection_Chapter_DocumentId(Long sectionChapterDocumentId);
}
