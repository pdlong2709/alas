package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import com.alas.backend.common.enums.DocumentType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "ai_answer_citations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AIAnswerCitation extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "ai_answer_id", nullable = false)
    private AIAnswer aiAnswer;

    @ManyToOne
    @JoinColumn(name = "legal_article_id")
    private LegalArticle legalArticle;

    @ManyToOne
    @JoinColumn(name = "legal_clause_id")
    private LegalClause legalClause;

    @Column(columnDefinition = "TEXT")
    private String quote;

    @Column(name = "document_code")
    private String documentCode;

    @Column(name = "document_title")
    private String documentTitle;

    @Column(name = "document_type")
    private DocumentType documentType;
}
