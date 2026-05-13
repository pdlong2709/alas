package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import com.alas.backend.common.enums.ReferenceRelationType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "legal_reference_mappings", indexes = {
        @Index(name = "idx_source_document", columnList = "source_document_id"),
        @Index(name = "idx_target_document", columnList = "target_document_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LegalReferenceMapping extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "source_document_id", nullable = false)
    @ToString.Exclude
    private LegalDocument sourceDocument;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "target_document_id", nullable = false)
    @ToString.Exclude
    private LegalDocument targetDocument;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReferenceRelationType relationshipType;

    private LocalDate effectiveDate;

    @Column(columnDefinition = "TEXT")
    private String note;

    @OneToMany(mappedBy = "mapping", cascade = CascadeType.ALL, orphanRemoval = true)
    @ToString.Exclude
    private List<LegalReferenceMappingUnit> units;
}