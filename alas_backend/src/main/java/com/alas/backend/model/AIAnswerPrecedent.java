package com.alas.backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "ai_answer_precedents")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AIAnswerPrecedent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ai_answer_id", nullable = false)
    private AIAnswer aiAnswer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "precedent_id", nullable = false)
    private Precedent precedent;

    @Column
    private String relevance;
}