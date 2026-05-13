package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "legal_chapters")
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class LegalChapter extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "document_id")
    private LegalDocument document;

    @Column(nullable = true)
    private Integer chapterNumber;

    @Column(nullable = true, columnDefinition = "TEXT")
    private String title;

    @Column(nullable = true, columnDefinition = "TEXT")
    private String summary;

    @Column(nullable = false)
    private Integer orderIndex;

    @Column(nullable = false)
    private LocalDate effectiveFrom;

    @Column(nullable = false)
    private LocalDate effectiveTo;

    @OneToMany(mappedBy = "chapter", cascade = CascadeType.ALL)
    private List<LegalSection> sections;
}
