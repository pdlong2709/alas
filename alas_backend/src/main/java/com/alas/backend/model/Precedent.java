package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import com.alas.backend.common.enums.CourtLevel;
import com.alas.backend.common.enums.PrecedentStatus;
import com.alas.backend.common.enums.ScenarioStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "precedents")
@NoArgsConstructor
@AllArgsConstructor
@Data
public class Precedent extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "precedent_number", unique = true, nullable = false, length = 100)
    private String precedentNumber;

    @Column(nullable = false)
    private String title;

    @Lob
    private String summary;

    @Lob
    @Column(nullable = false, columnDefinition = "LONGTEXT")
    private String content;

    @Lob
    private String legalProvisions;

    @Lob
    private String keywords;

    @Column(name = "case_reference", length = 255)
    private String caseReference;

    @Enumerated(EnumType.STRING)
    @Column(name = "court_level")
    private CourtLevel courtLevel;

    private LocalDate approvalDate;

    private LocalDate announcementDate;

    @Column(name = "announcement_number", length = 100)
    private String announcementNumber;

    @Lob
    private String contentPosition;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String legalAnalysis;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String judgmentContent;

    @Enumerated(EnumType.STRING)
    private PrecedentStatus precedentStatus;

    @Column(nullable = false)
    private boolean syncedToPinecone = false;
}
