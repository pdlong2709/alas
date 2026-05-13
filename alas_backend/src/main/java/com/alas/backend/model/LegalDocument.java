package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import com.alas.backend.common.enums.DocumentStatus;
import com.alas.backend.common.enums.DocumentType;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "legal_documents")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LegalDocument extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String documentCode;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DocumentType documentType;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String title;

    private String issuingBody;
    private LocalDate issueDate;
    private LocalDate effectiveDate;
    private LocalDate expireDate;

    private String gazetteNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DocumentStatus status;

    @Column(columnDefinition = "TEXT")
    private String sourceUrl;

    @OneToMany(mappedBy = "document", cascade = CascadeType.ALL)
    private List<LegalChapter> chapters;
}

