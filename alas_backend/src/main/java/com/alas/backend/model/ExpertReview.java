package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import com.alas.backend.common.enums.ReviewStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "expert_reviews")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExpertReview extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String question;

    @OneToOne
    @JoinColumn(name = "query_message_id", nullable = false)
    private QueryMessage queryMessage;

    @ManyToOne
    @JoinColumn(name = "expert_id", nullable = false)
    private User expert;

    @Column(columnDefinition = "LONGTEXT")
    private String editedSummary;

    @Column(columnDefinition = "LONGTEXT")
    private String editedLegalBasis;

    @Column(columnDefinition = "LONGTEXT")
    private String editedAnalysis;

    @Column(columnDefinition = "LONGTEXT")
    private String editedConclusion;

    @Column(columnDefinition = "LONGTEXT")
    private String editedActionSteps;

    @Column(columnDefinition = "LONGTEXT")
    private String editedNote;

    @Column(columnDefinition = "LONGTEXT")
    private String comment;

    @Enumerated(EnumType.STRING)
    private ReviewStatus status;

    private LocalDateTime reviewedAt;

    @OneToMany(
            mappedBy = "expertReview",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<ExpertReviewScenario> reviewScenarios = new ArrayList<>();

    @OneToMany(
            mappedBy = "expertReview",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<ExpertReviewPrecedent> reviewPrecedents = new ArrayList<>();
}