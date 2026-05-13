package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "legal_sections")
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class LegalSection extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "chapter_id")
    private LegalChapter chapter;

    @Column(nullable = true)
    private Integer sectionNumber;

    @Column(nullable = true, columnDefinition = "TEXT")
    private String title;

    @Column(nullable = false)
    private Integer orderIndex;

    @Column(nullable = false)
    private LocalDate effectiveFrom;

    @Column(nullable = false)
    private LocalDate effectiveTo;

    @OneToMany(mappedBy = "section", cascade = CascadeType.ALL)
    private List<LegalArticle> articles;
}
