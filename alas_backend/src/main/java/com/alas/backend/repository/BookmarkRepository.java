package com.alas.backend.repository;

import com.alas.backend.common.enums.BookmarkStatus;
import com.alas.backend.common.enums.BookmarkType;
import com.alas.backend.dto.response.bookmarkResponse.BookmarkWithNameResponse;
import com.alas.backend.model.Bookmark;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface BookmarkRepository extends JpaRepository<Bookmark, Long> {
    Long countByUser_IdAndBookmarkTypeAndStatus(Long userId, BookmarkType targetType, BookmarkStatus status);

    boolean existsByUser_IdAndBookmarkTypeAndTargetIdAndStatus(Long userId, BookmarkType bookmarkType, Long targetId, BookmarkStatus status);

    Page<Bookmark> findByUser_IdAndBookmarkTypeAndStatus(Long userId, BookmarkType bookmarkType, BookmarkStatus status, Pageable pageable);

    @Query("""
    SELECT new com.alas.backend.dto.response.bookmarkResponse.BookmarkWithNameResponse(
        b.id,
        b.user.id,
        b.bookmarkType,
        b.targetId,
        COALESCE(ld.title, qs.title, sc.title, p.title),
        b.savedAt
    )
    FROM Bookmark b
    LEFT JOIN LegalDocument ld
        ON b.targetId = ld.id AND b.bookmarkType = com.alas.backend.common.enums.BookmarkType.LEGAL_DOCUMENT
    LEFT JOIN QuerySession qs
        ON b.targetId = qs.id AND b.bookmarkType = com.alas.backend.common.enums.BookmarkType.QUERY_SESSION
    LEFT JOIN LegalScenario sc
        ON b.targetId = sc.id AND b.bookmarkType = com.alas.backend.common.enums.BookmarkType.LEGAL_SCENARIO
    LEFT JOIN Precedent p
        ON b.targetId = p.id AND b.bookmarkType = com.alas.backend.common.enums.BookmarkType.PRECEDENT
    WHERE b.user.id = :userId
      AND b.bookmarkType = :bookmarkType
      AND b.status = com.alas.backend.common.enums.BookmarkStatus.ACTIVE
      AND (
            (b.bookmarkType = com.alas.backend.common.enums.BookmarkType.LEGAL_DOCUMENT
                AND ld.status = com.alas.backend.common.enums.DocumentStatus.VALID)
         OR (b.bookmarkType = com.alas.backend.common.enums.BookmarkType.QUERY_SESSION
                AND qs.id IS NOT NULL)
         OR (b.bookmarkType = com.alas.backend.common.enums.BookmarkType.LEGAL_SCENARIO
                AND sc.scenarioStatus IN (
                    com.alas.backend.common.enums.ScenarioStatus.VALID,
                    com.alas.backend.common.enums.ScenarioStatus.PENDING_DELETE,
                    com.alas.backend.common.enums.ScenarioStatus.PENDING_UNASSIGN
                ))
         OR (b.bookmarkType = com.alas.backend.common.enums.BookmarkType.PRECEDENT
                AND p.precedentStatus = com.alas.backend.common.enums.PrecedentStatus.VALID)
      )
""")
    Page<BookmarkWithNameResponse> getBookmarksWithName(
            @Param("userId") Long userId,
            @Param("bookmarkType") BookmarkType bookmarkType,
            Pageable pageable
    );
}