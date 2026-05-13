package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import com.alas.backend.common.enums.ScenarioReferenceType;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "scenario_legal_references")
@NoArgsConstructor
@AllArgsConstructor
@Data
public class ScenarioLegalReference extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "scenario_id")
    private LegalScenario scenario;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "document_id")
    private LegalDocument document;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "chapter_id")
    private LegalChapter chapter;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "section_id")
    private LegalSection section;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "article_id")
    private LegalArticle article;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "clause_id")
    private LegalClause clause;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ScenarioReferenceType referenceType;

    @Column(name = "display_text")
    private String displayText;
}
