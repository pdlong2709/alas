package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "legal_articles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LegalArticle extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer articleNumber;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String title;

    @Column(nullable = true, columnDefinition = "LONGTEXT")
    private String content;

    @Column(nullable = false)
    private Integer orderIndex;

    @Column(nullable = false)
    private LocalDate effectiveFrom;

    @Column(nullable = false)
    private LocalDate effectiveTo;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "section_id")
    private LegalSection section;

    @OneToMany(mappedBy = "article", cascade = CascadeType.ALL)
    private List<LegalClause> clauses;

    @Column(nullable = false)
    private boolean syncedToPinecone = false;
}
