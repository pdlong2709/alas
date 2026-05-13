package com.alas.backend.dto.response.expertReviewResponse;

import com.alas.backend.common.enums.ReviewStatus;
import com.alas.backend.dto.response.aiResponse.SimilarCaseResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
@Data
@Builder
public class ExpertReviewResponse {

    private Long id;
    private Long queryMessageId;
    private Long expertId;
    private String expertName;
    private String expertEmail;
    private String question;
    private String editedSummary;
    private String editedLegalBasis;
    private String editedAnalysis;
    private String editedConclusion;
    private List<SimilarCaseResponse> editedSimilarCases;
    private String editedActionSteps;
    private String editedNote;
    private String comment;
    private ReviewStatus status;
    private Boolean isFinalVersion;
    private LocalDateTime reviewedAt;
    private LocalDateTime createdAt;
}