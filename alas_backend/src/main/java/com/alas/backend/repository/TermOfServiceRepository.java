package com.alas.backend.repository;

import com.alas.backend.common.enums.PolicyStatus;
import com.alas.backend.model.TermsOfService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TermOfServiceRepository extends JpaRepository<TermsOfService, Long> {
    List<TermsOfService> findAllByStatus(PolicyStatus status);

    Optional<TermsOfService> findByStatus(PolicyStatus status);

    boolean existsByVersion(String version);

    boolean existsByVersionAndIdNot(String version, Long id);

    boolean existsByVersionAndStatusNotIn(String version, List<PolicyStatus> statuses);

    boolean existsByVersionAndIdNotAndStatusNotIn(String version, Long id, List<PolicyStatus> statuses);

    boolean existsByStatusAndIdNot(PolicyStatus status, Long id);

    @Query("""
            SELECT DISTINCT t
            FROM TermsOfService t
            WHERE (:title IS NULL OR t.title LIKE %:title%)
            AND (:effectiveFrom IS NULL OR t.effectiveFrom >= :effectiveFrom)
            AND (:effectiveTo IS NULL OR t.expiredTo <= :effectiveTo)
            AND (:policyStatus IS NULL OR t.status = :policyStatus)
            AND (:version IS NULL OR t.version = :version)
            AND (:createdBy IS NULL OR t.createdBy.fullName LIKE %:createdBy%)
            AND (:updatedBy IS NULL OR t.updatedBy.fullName LIKE %:updatedBy%)
            """)
    List<TermsOfService> filterTermOfServices(String title, LocalDate effectiveFrom, LocalDate effectiveTo, PolicyStatus policyStatus, String version, String createdBy, String updatedBy);

    @Query(value = """
            SELECT DISTINCT t
            FROM TermsOfService t
            LEFT JOIN FETCH t.createdBy cb
            LEFT JOIN FETCH t.updatedBy ub
            WHERE (:title IS NULL OR LOWER(t.title) LIKE LOWER(CONCAT('%', :title, '%')))
            AND (:effectiveFrom IS NULL OR t.effectiveFrom >= :effectiveFrom)
            AND (:effectiveTo IS NULL OR t.expiredTo <= :effectiveTo)
            AND (:policyStatus IS NULL OR t.status = :policyStatus)
            AND (:version IS NULL OR t.version LIKE %:version%)
            """,
    countQuery = """
            SELECT COUNT(DISTINCT t)
            FROM TermsOfService t
            LEFT JOIN t.createdBy cb
            LEFT JOIN t.updatedBy ub
            WHERE (:title IS NULL OR LOWER(t.title) LIKE LOWER(CONCAT('%', :title, '%')))
            AND (:effectiveFrom IS NULL OR t.effectiveFrom >= :effectiveFrom)
            AND (:effectiveTo IS NULL OR t.expiredTo <= :effectiveTo)
            AND (:policyStatus IS NULL OR t.status = :policyStatus)
            AND (:version IS NULL OR t.version LIKE %:version%)
            """
    )
    Page<TermsOfService> filterTermOfServicesPaging(
            String title,
            LocalDate effectiveFrom,
            LocalDate effectiveTo,
            PolicyStatus policyStatus,
            String version,
            String createdBy,
            String updatedBy,
            Pageable pageable
    );

    @Query("""
            SELECT
                COUNT(t),
                SUM(CASE WHEN t.status = 'DRAFT' THEN 1 ELSE 0 END),
                SUM(CASE WHEN t.status = 'EXPIRED' THEN 1 ELSE 0 END),
                SUM(CASE WHEN t.status = 'DELETED' THEN 1 ELSE 0 END)
            FROM TermsOfService t
            """)
    Object getTermOfServiceStatistics();
}
