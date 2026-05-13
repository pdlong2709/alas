package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import com.alas.backend.common.enums.SuggestedQuestionStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "suggested_questions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SuggestedQuestion extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private SuggestedQuestionCategory category;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String question;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private SuggestedQuestionStatus status = SuggestedQuestionStatus.ACTIVE;


}

