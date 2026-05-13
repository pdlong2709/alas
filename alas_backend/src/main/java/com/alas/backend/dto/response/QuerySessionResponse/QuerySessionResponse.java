package com.alas.backend.dto.response.QuerySessionResponse;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuerySessionResponse {
    private Long id;
    private String title;
    private String status;
    private String complexityLevel;
    private String detectedField;
    private LocalDateTime createdAt;
    private LocalDateTime closedAt;
    private boolean hasWarningSimilarCases;
}
