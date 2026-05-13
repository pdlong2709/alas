package com.alas.backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "expert_review_precedents")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExpertReviewPrecedent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "expert_review_id", nullable = false)
    private ExpertReview expertReview;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "precedent_id", nullable = false)
    private Precedent precedent;

    @Column(nullable = false)
    private String status;

    @Column
    private String relevance;
}