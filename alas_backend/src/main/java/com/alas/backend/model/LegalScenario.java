package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import com.alas.backend.common.enums.LegalCategory;
import com.alas.backend.common.enums.ScenarioStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "legal_scenarios")
@NoArgsConstructor
@AllArgsConstructor
@Data
public class LegalScenario extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "scenario_number", unique = true, nullable = false, length = 100)
    private String scenarioNumber;

    @Lob
    @Column(nullable = false)
    private String title;

    @Lob
    private String summary;

    @Lob
    @Column(nullable = false, columnDefinition = "LONGTEXT")
    private String situationDescription;

    @Lob
    @Column(nullable = false, columnDefinition = "LONGTEXT")
    private String legalQuestion;

    @Lob
    @Column(nullable = false, columnDefinition = "LONGTEXT")
    private String legalAnalysis;

    @Lob
    @Column(nullable = false, columnDefinition = "LONGTEXT")
    private String answer;

    @OneToMany(
            mappedBy = "scenario",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<ScenarioLegalReference> legalReferences;

    @Enumerated(EnumType.STRING)
    @Column(name = "category")
    private LegalCategory category;

    @Enumerated(EnumType.STRING)
    @Column(name = "scenario_status")
    private ScenarioStatus scenarioStatus;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private LocalDateTime lastEditedAt;

    @Column(name = "submitted_at")
    private LocalDateTime submittedAt;

    @Column(name = "assign_to_ai")
    private Boolean assignedToAi = false;

    @Column(name = "reason_for_cancelling", nullable = true)
    private String reasonForCancelling;

    @Column(nullable = true)
    private String reasonForDeleting;

    @Column(nullable = true)
    private String rejectReason;

    @Column(nullable = true)
    private LocalDateTime rejectedAt;

    @Column(nullable = false)
    private boolean syncedToPinecone = false;
}
