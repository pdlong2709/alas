package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import com.alas.backend.common.enums.DocumentRelationshipType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "document_hierarchies")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DocumentHierarchy extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "parent_document_id")
    private LegalDocument parentDocument;

    @ManyToOne(optional = false)
    @JoinColumn(name = "child_document_id")
    private LegalDocument childDocument;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DocumentRelationshipType relationshipType;

}

