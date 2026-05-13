package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "ai_answer_feedbacks")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AIAnswerFeedback extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "query_message_id")
    private QueryMessage queryMessage;

    @ManyToOne
    private User user;

    @Column(nullable = false)
    private Integer rating;

    private Boolean isLike;

    @Column(columnDefinition = "TEXT")
    private String comment;
}
