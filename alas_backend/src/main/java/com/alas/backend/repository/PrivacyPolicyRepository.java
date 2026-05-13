package com.alas.backend.repository;

import com.alas.backend.common.enums.PolicyStatus;
import com.alas.backend.model.PrivacyPolicy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface PrivacyPolicyRepository extends JpaRepository<PrivacyPolicy, Long> {
    List<PrivacyPolicy> findPrivacyPoliciesByStatus(PolicyStatus status);

    Optional<PrivacyPolicy> findByStatus(PolicyStatus status);

    boolean existsByVersionAndStatusNotIn(String version, Collection<PolicyStatus> excludedStatuses);

    boolean existsByVersionAndIdNotAndStatusNotIn(String version, Long id,Collection<PolicyStatus> excludedStatuses);

    @Query("""
                SELECT DISTINCT p
                FROM PrivacyPolicy p
                WHERE (:title IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', :title, '%')))
                AND (:effectiveFrom IS NULL OR p.effectiveFrom >= :effectiveFrom)
                AND (:effectiveTo IS NULL OR p.expiredTo <= :effectiveTo)
                AND (:policyStatus IS NULL OR p.status = :policyStatus)
                AND (:version IS NULL OR p.version = :version)
                AND (:createdBy IS NULL OR LOWER(p.createdBy.fullName) LIKE LOWER(CONCAT('%', :createdBy, '%')))
                AND (:updatedBy IS NULL OR LOWER(p.updatedBy.fullName) LIKE LOWER(CONCAT('%', :updatedBy, '%')))
            """)
    List<PrivacyPolicy> filterPolicies(
            String title,
            LocalDate effectiveFrom,
            LocalDate effectiveTo,
            PolicyStatus policyStatus,
            String version,
            String createdBy,
            String updatedBy
    );

    @Query(value = """
                SELECT DISTINCT p
                FROM PrivacyPolicy p
                LEFT JOIN FETCH p.createdBy cb
                LEFT JOIN FETCH p.updatedBy ub
                WHERE (:title IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', :title, '%')))
                AND (:effectiveFrom IS NULL OR p.effectiveFrom >= :effectiveFrom)
                AND (:effectiveTo IS NULL OR p.expiredTo <= :effectiveTo)
                AND (:policyStatus IS NULL OR p.status = :policyStatus)
                AND (:version IS NULL OR p.version LIKE %:version%)
            """,
            countQuery = """
                        SELECT COUNT(DISTINCT p)
                        FROM PrivacyPolicy p
                        LEFT JOIN p.createdBy cb
                        LEFT JOIN p.updatedBy ub
                        WHERE (:title IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', :title, '%')))
                        AND (:effectiveFrom IS NULL OR p.effectiveFrom >= :effectiveFrom)
                        AND (:effectiveTo IS NULL OR p.expiredTo <= :effectiveTo)
                        AND (:policyStatus IS NULL OR p.status = :policyStatus)
                        AND (:version IS NULL OR p.version LIKE %:version%)
                    """)
    Page<PrivacyPolicy> filterPoliciesPaging(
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
        SELECT DISTINCT p.version
        FROM PrivacyPolicy p
        WHERE p.status <> com.alas.backend.common.enums.PolicyStatus.DELETED
        ORDER BY p.version DESC
        """)
    List<String> getAllPrivacyPoliciesVersion();

    @Query("""
            SELECT
                COUNT(p),
                SUM(CASE WHEN p.status = 'DRAFT' THEN 1 ELSE 0 END),
                SUM(CASE WHEN p.status = 'EXPIRED' THEN 1 ELSE 0 END),
                SUM(CASE WHEN p.status = 'DELETED' THEN 1 ELSE 0 END)
            FROM PrivacyPolicy p
            """)
    Object getPrivacyPolicyStatistics();
}
