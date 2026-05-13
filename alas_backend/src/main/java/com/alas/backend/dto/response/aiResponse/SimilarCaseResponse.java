package com.alas.backend.dto.response.aiResponse;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SimilarCaseResponse {
    private Long id;
    private String title;
    private String description;
    private String analysis;
    private String answer;
    private String relevance;
    private String type;
    private String reference;
    private String expertStatus;
}