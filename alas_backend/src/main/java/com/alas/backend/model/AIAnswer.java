package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import com.alas.backend.common.enums.AIAnswerStatus;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "ai_answers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AIAnswer extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    @JsonIgnore
    @ToString.Exclude
    private QuerySession session;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "message_id")
    private QueryMessage queryMessage;

    @Column(nullable = false, columnDefinition = "LONGTEXT")
    private String explanation;

    @Column(columnDefinition = "LONGTEXT")
    private String actionSteps;

    @Column(columnDefinition = "TEXT")
    private String warningNote;

    private BigDecimal confidenceLevel;
    private Integer processingTime;

    private String expertComment;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AIAnswerStatus status;

    @OneToMany(
            mappedBy = "aiAnswer",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<AIAnswerCitation> citations = new ArrayList<>();

    @OneToMany(
            mappedBy = "aiAnswer",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<AIAnswerScenario> answerScenarios = new ArrayList<>();

    @OneToMany(
            mappedBy = "aiAnswer",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<AIAnswerPrecedent> answerPrecedents = new ArrayList<>();

    private String warningSimilarCases;

    @Column(name = "owner_data")
    private boolean ownerData = true;

    @Column(nullable = false)
    private boolean syncedToPinecone = false;
}