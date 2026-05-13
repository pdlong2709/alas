package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "legal_clauses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LegalClause extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private LegalArticle article;

    @Column(nullable = false)
    private String clauseNumber;

    @Column(nullable = false, columnDefinition = "LONGTEXT")
    private String content;

    @Column(nullable = false)
    private Integer orderIndex;

    @Column(nullable = false)
    private LocalDate effectiveFrom;

    @Column(nullable = false)
    private LocalDate effectiveTo;

    @Column(nullable = false)
    private boolean syncedToPinecone = false;
}
