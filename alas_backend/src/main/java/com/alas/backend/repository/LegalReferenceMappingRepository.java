package com.alas.backend.repository;

import com.alas.backend.common.enums.ReferenceRelationType;
import com.alas.backend.common.enums.ReferenceUnitType;
import com.alas.backend.model.LegalReferenceMapping;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface LegalReferenceMappingRepository
        extends JpaRepository<LegalReferenceMapping, Long> {

    List<LegalReferenceMapping> findBySourceDocumentIdOrTargetDocumentId(
            Long sourceDocumentId, Long targetDocumentId);

    List<LegalReferenceMapping> findBySourceDocumentIdAndTargetDocumentIdAndRelationshipType(Long sourceDocumentId, Long targetDocumentId, ReferenceRelationType relationshipType);

    @Modifying
    @Transactional
    @Query("UPDATE LegalReferenceMapping m SET " +
            "m.relationshipType = :type, " +
            "m.effectiveDate = :effectiveDate, " +
            "m.note = :note " +
            "WHERE m.id = :id")
    int updateRelationshipFields(
            @Param("id") Long id,
            @Param("type") ReferenceRelationType type,
            @Param("effectiveDate") LocalDate effectiveDate,
            @Param("note") String note
    );

    List<LegalReferenceMapping> findBySourceDocument_IdOrTargetDocument_Id(Long sourceDocumentId, Long targetDocumentId);
}

