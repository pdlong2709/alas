package com.alas.backend.model;

import com.alas.backend.common.entity.BaseEntity;
import com.alas.backend.common.enums.ComplexityLevel;
import com.alas.backend.common.enums.SessionStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "query_sessions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QuerySession extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String detectedField;

    @Enumerated(EnumType.STRING)
    private ComplexityLevel complexityLevel;

    private String title;
    private LocalDateTime closedAt;

    private boolean hasWarningSimilarCases;
}

