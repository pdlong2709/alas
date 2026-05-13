package com.alas.backend.repository;

import com.alas.backend.common.enums.CourtLevel;
import com.alas.backend.common.enums.PrecedentStatus;
import com.alas.backend.model.LegalScenario;
import com.alas.backend.model.Precedent;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Repository
public interface PrecedentRepository extends JpaRepository<Precedent, Long> {

    @Query("SELECT p FROM Precedent p WHERE p.precedentStatus = 'VALID'")
    Page<Precedent> getAllValidPrecedents(Pageable pageable);

    boolean existsByPrecedentNumberAndPrecedentStatusNot(String precedentNumber, PrecedentStatus precedentStatus);

    boolean existsByPrecedentNumberAndIdNot(String precedentNumber, Long id);

    @Query("""
            SELECT DISTINCT p
            FROM Precedent p
            WHERE (:precedentNumber IS NULL OR LOWER(p.precedentNumber) LIKE LOWER(CONCAT('%',:precedentNumber, '%')))
            AND (:title IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', :title, '%')))
            AND (:courtLevel IS NULL OR p.courtLevel = :courtLevel)
            AND (:approvalDateFrom IS NULL OR p.approvalDate >= :approvalDateFrom)
            AND (:approvalDateTo IS NULL OR p.approvalDate <= :approvalDateTo)
            AND (:announcementDateFrom IS NULL OR p.announcementDate >= :announcementDateFrom)
            AND (:announcementDateTo IS NULL OR p.announcementDate <= :announcementDateTo)
            AND (:announcementNumber IS NULL OR LOWER(p.announcementNumber) LIKE LOWER(CONCAT('%', :announcementNumber, '%')))
            AND p.precedentStatus = com.alas.backend.common.enums.PrecedentStatus.VALID
            """)
    Page<Precedent> filterPrecedent(
            @Param("precedentNumber") String precedentNumber,
            @Param("title") String title,
            @Param("courtLevel") CourtLevel courtLevel,
            @Param("approvalDateFrom") LocalDate approvalDateFrom,
            @Param("approvalDateTo") LocalDate approvalDateTo,
            @Param("announcementDateFrom") LocalDate announcementDateFrom,
            @Param("announcementDateTo") LocalDate announcementDateTo,
            @Param("announcementNumber") String announcementNumber,
            Pageable pageable
    );

    @Query(value = """
            SELECT DISTINCT p
            FROM Precedent p
            WHERE(:courtLevel IS NULL OR p.courtLevel = :courtLevel)
              AND(:approvalDateFrom IS NULL OR p.approvalDate >= :approvalDateFrom)
              AND(:approvalDateTo IS NULL OR p.approvalDate <= :approvalDateTo)
              AND(:announcementDateFrom IS NULL OR p.announcementDate >= :announcementDateFrom)
              AND(:announcementDateTo IS NULL OR p.announcementDate <= :announcementDateTo)
              AND(:searchTerm IS NULL
                      OR :searchTerm = ''
                      OR LOWER(CONCAT(COALESCE(p.precedentNumber, ''), ' ',
                                      COALESCE(p.title, ''), ' ',
                                      COALESCE(p.announcementNumber, '')))
                      LIKE LOWER(CONCAT('%', :searchTerm, '%'))
                      )
            """,
            countQuery = """
                    SELECT COUNT(p)
                    FROM Precedent p
                    WHERE(:courtLevel IS NULL OR p.courtLevel = :courtLevel)
                      AND(:approvalDateFrom IS NULL OR p.approvalDate >= :approvalDateFrom)
                      AND(:approvalDateTo IS NULL OR p.approvalDate <= :approvalDateTo)
                      AND(:announcementDateFrom IS NULL OR p.announcementDate >= :announcementDateFrom)
                      AND(:announcementDateTo IS NULL OR p.announcementDate <= :announcementDateTo)
                      AND(:searchTerm IS NULL
                              OR :searchTerm = ''
                              OR LOWER(CONCAT(COALESCE(p.precedentNumber, ''), ' ',
                                              COALESCE(p.title, ''), ' ',
                                              COALESCE(p.announcementNumber, '')))
                              LIKE LOWER(CONCAT('%', :searchTerm, '%'))
                              )
                    """)
    Page<Precedent> filterPrecedentAdmin(
            @Param("searchTerm") String searchTerm,
            @Param("courtLevel") CourtLevel courtLevel,
            @Param("approvalDateFrom") LocalDate approvalDateFrom,
            @Param("approvalDateTo") LocalDate approvalDateTo,
            @Param("announcementDateFrom") LocalDate announcementDateFrom,
            @Param("announcementDateTo") LocalDate announcementDateTo,
            Pageable pageable
    );

    @Query("""
                    SELECT p.courtLevel, COUNT(p)
                    FROM Precedent p
                    GROUP BY p.courtLevel
            """)
    List<Object[]> getPrecedentCourtLevelStatistics();

    @Query("""
                    SELECT p.precedentStatus, COUNT(p)
                    FROM Precedent p
                    GROUP BY p.precedentStatus
            """)
    List<Object[]> getPrecedentStatusStatistics();

    @Query("SELECT p FROM Precedent p WHERE p.syncedToPinecone = false AND p.precedentStatus = :status")
    List<Precedent> findPrecedentsNotSyncedToPinecone(@Param("status") PrecedentStatus status);
}