package com.alas.backend.repository;

import com.alas.backend.common.enums.DocumentStatus;
import com.alas.backend.common.enums.DocumentType;
import com.alas.backend.dto.response.lawResponse.LegalDocumentResponse;
import com.alas.backend.model.LegalDocument;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface LegalDocumentRepository extends JpaRepository<LegalDocument, Long> {
    Page<LegalDocument> findAllByStatus (DocumentStatus status, Pageable pageable);
    List<LegalDocument> findAllByStatus(DocumentStatus status);

    @Query("SELECT d FROM LegalDocument d " +
            "WHERE (:documentCode IS NULL OR d.documentCode LIKE CONCAT('%', :documentCode, '%'))" +
            "AND (:documentType IS NULL OR d.documentType = :documentType)" +
            "AND (:effectiveDate IS NULL OR d.effectiveDate >= :effectiveDate)" +
            "AND (:expiredDate IS NULL OR (d.effectiveDate <= :expiredDate AND d.expireDate >= :expiredDate))" +
            "AND (:issueDate IS NULL OR d.issueDate = :issueDate)" +
            "AND (:issuingBody IS NULL OR d.issuingBody = :issuingBody)" +
            "AND (:documentStatus IS NULL OR d.status = :documentStatus)" +
            "AND (:title IS NULL OR d.title LIKE CONCAT('%', :title, '%'))")
    Page<LegalDocument> filterDocument(
            String documentCode,
            DocumentType documentType,
            LocalDate effectiveDate,
            LocalDate expiredDate,
            LocalDate issueDate,
            String issuingBody,
            DocumentStatus documentStatus,
            String title,
            Pageable pageable);

    LegalDocument findByTitle(String title);

    boolean existsByDocumentCode(String documentCode);

    boolean existsByDocumentCodeAndIdNot(String documentCode, Long id);

    Long countByStatus(DocumentStatus status);

    @Query("SELECT d FROM LegalDocument d WHERE d.status = com.alas.backend.common.enums.DocumentStatus.VALID")
    Page<LegalDocument> findAllValidDocument(Pageable pageable);

    Optional<LegalDocument> findByDocumentCode(String documentCode);

    List<LegalDocument> findByDocumentTypeAndStatus(DocumentType documentType, DocumentStatus status);

    boolean existsByDocumentCodeAndStatusNot(String documentCode, DocumentStatus status);
}
