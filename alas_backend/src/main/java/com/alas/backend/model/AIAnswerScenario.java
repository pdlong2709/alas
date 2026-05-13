package com.alas.backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "ai_answer_scenarios")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AIAnswerScenario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ai_answer_id", nullable = false)
    private AIAnswer aiAnswer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scenario_id", nullable = false)
    private LegalScenario scenario;

    @Column
    private String relevance;
}