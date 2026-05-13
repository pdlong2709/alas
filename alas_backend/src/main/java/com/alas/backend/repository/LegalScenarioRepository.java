package com.alas.backend.repository;

import com.alas.backend.common.enums.LegalCategory;
import com.alas.backend.common.enums.ScenarioStatus;
import com.alas.backend.model.LegalScenario;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LegalScenarioRepository extends JpaRepository<LegalScenario, Long> {
    @Query("""
            SELECT DISTINCT l
            FROM LegalScenario l
            LEFT JOIN l.legalReferences r
            WHERE ((:scenarioStatus IS NULL)
                    OR (l.scenarioStatus = :scenarioStatus)
                    OR (l.scenarioStatus IN(
                        com.alas.backend.common.enums.ScenarioStatus.PENDING_DELETE,
                        com.alas.backend.common.enums.ScenarioStatus.PENDING_UNASSIGN
                    ))
            )
            """)
    Page<LegalScenario> findAllScenariosByStatus(ScenarioStatus scenarioStatus, Pageable pageable);

    Page<LegalScenario> findByUserIdAndScenarioStatusNot(
            long id,
            ScenarioStatus status,
            Pageable pageable
    );

    @Query("""
            SELECT DISTINCT l
            FROM LegalScenario l
            LEFT JOIN l.legalReferences r
            WHERE (:category IS NULL OR l.category = :category)
            AND (:scenarioNumber IS NULL OR l.scenarioNumber LIKE %:scenarioNumber%)
            AND (:title IS NULL OR l.title LIKE %:title%)
            AND (:displayText IS NULL OR r.displayText LIKE %:displayText%)
            AND l.scenarioStatus IN :statuses
            AND (:userId IS NULL OR l.user.id = :userId)
            """)
    Page<LegalScenario> filterScenarios(
            @Param("category") LegalCategory category,
            @Param("scenarioNumber") String scenarioNumber,
            @Param("title") String title,
            @Param("displayText") String displayText,
            @Param("statuses") List<ScenarioStatus> statuses,
            @Param("userId") Long userId,
            Pageable pageable
    );

    @Query("""
            SELECT DISTINCT l
            FROM LegalScenario l
            LEFT JOIN l.legalReferences r
            WHERE (:category IS NULL OR l.category = :category)
            AND (:scenarioNumber IS NULL OR l.scenarioNumber LIKE %:scenarioNumber%)
            AND (:title IS NULL OR l.title LIKE %:title%)
            AND (:displayText IS NULL OR r.displayText LIKE %:displayText%)
            AND l.scenarioStatus IN :statuses
            AND (:userId IS NULL OR l.user.id = :userId)
            """)
    Page<LegalScenario> filterScenariosByOwner(
            @Param("category") LegalCategory category,
            @Param("scenarioNumber") String scenarioNumber,
            @Param("title") String title,
            @Param("displayText") String displayText,
            @Param("statuses") List<ScenarioStatus> statuses,
            @Param("userId") Long userId,
            Pageable pageable
    );

    // JOIN FETCH l.user u — load User cùng lúc với Scenario trong 1 câu SQL, tránh N+1 query
    // LEFT JOIN FETCH u.profile p — load UserProfile (có thể null) cùng lúc, tránh thêm query khi mapper truy cập profile
    // LEFT JOIN l.legalReferences r — không dùng FETCH vì chỉ cần filter theo displayText, không cần eager load toàn bộ references
    // DISTINCT — tránh trùng lặp scenario khi 1 scenario có nhiều legalReferences khớp điều kiện
    // countQuery riêng — bắt buộc khi dùng JOIN FETCH + Page, vì Hibernate không tự tạo được count query từ FETCH
    @Query(value = """
            SELECT DISTINCT l
            FROM LegalScenario l
            JOIN FETCH l.user u
            LEFT JOIN FETCH u.profile p
            LEFT JOIN l.legalReferences r
            WHERE (:category IS NULL OR l.category = :category)
            AND (:scenarioNumber IS NULL OR l.scenarioNumber LIKE %:scenarioNumber%)
            AND (:title IS NULL OR l.title LIKE %:title%)
            AND (:displayText IS NULL OR r.displayText LIKE %:displayText%)
            AND (:scenarioStatus IS NULL OR l.scenarioStatus = :scenarioStatus)
            AND l.scenarioStatus NOT IN (
                com.alas.backend.common.enums.ScenarioStatus.DRAFT,
                com.alas.backend.common.enums.ScenarioStatus.DELETED
            )
            AND (:userId IS NULL OR u.id = :userId)
            """,
            countQuery = """
                    SELECT COUNT(DISTINCT l)
                    FROM LegalScenario l
                    LEFT JOIN l.legalReferences r
                    WHERE (:category IS NULL OR l.category = :category)
                    AND (:scenarioNumber IS NULL OR l.scenarioNumber LIKE %:scenarioNumber%)
                    AND (:title IS NULL OR l.title LIKE %:title%)
                    AND (:displayText IS NULL OR r.displayText LIKE %:displayText%)
                    AND (:scenarioStatus IS NULL OR l.scenarioStatus = :scenarioStatus)
                    AND l.scenarioStatus NOT IN (
                        com.alas.backend.common.enums.ScenarioStatus.DRAFT,
                        com.alas.backend.common.enums.ScenarioStatus.DELETED
                    )
                    AND (:userId IS NULL OR l.user.id = :userId)
                    """)
    Page<LegalScenario> adminFilterScenarios(
            @Param("category") LegalCategory category,
            @Param("scenarioNumber") String scenarioNumber,
            @Param("title") String title,
            @Param("displayText") String displayText,
            @Param("scenarioStatus") ScenarioStatus scenarioStatus,
            @Param("userId") Long userId,
            Pageable pageable
    );

    @Query("""
                SELECT COUNT(s) > 0
                FROM LegalScenario s
                WHERE s.title = :title
                AND s.scenarioStatus <> 'DELETED'
                AND s.id <> :id
            """)
    boolean existsActiveTitle(@Param("title") String title, @Param("id") Long id);

    Optional<LegalScenario> findTopByOrderByIdDesc();

    @Query("""
            SELECT l.scenarioStatus, COUNT(l)
            FROM LegalScenario l
            WHERE l.user.id = :userId
            AND l.scenarioStatus <> com.alas.backend.common.enums.ScenarioStatus.DELETED
            GROUP BY l.scenarioStatus
            """)
    List<Object[]> countScenarioGroupByStatus(@Param("userId") Long userId);

    @Query("""
            SELECT l.scenarioStatus, COUNT(l)
            FROM LegalScenario l
            WHERE l.scenarioStatus NOT IN(
                   com.alas.backend.common.enums.ScenarioStatus.DELETED,
                   com.alas.backend.common.enums.ScenarioStatus.DRAFT
            )
            GROUP BY l.scenarioStatus
            """)
    List<Object[]> countScenarioGroupByStatusAdmin();

    @Query(value = "SELECT * FROM legal_scenarios WHERE MATCH(title, situation_description, legal_question) AGAINST (?1 IN NATURAL LANGUAGE MODE)", nativeQuery = true)
    List<LegalScenario> fullTextSearch(String keyword);

    @Query("SELECT s FROM LegalScenario s WHERE s.syncedToPinecone = false AND s.assignedToAi = true")
    List<LegalScenario> findScenariosNotSyncedToPinecone();
}
