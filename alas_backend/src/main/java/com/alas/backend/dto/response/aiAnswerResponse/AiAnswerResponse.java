package com.alas.backend.dto.response.aiAnswerResponse;

import com.alas.backend.common.enums.AIAnswerStatus;
import com.alas.backend.dto.response.aiResponse.SimilarCaseResponse;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class AiAnswerResponse {
    private Long aiAnswerId;
    private Long sessionId;
    private String explanation;
    private List<SimilarCaseResponse> similarCases;
    private String actionSteps;
    private String warningNote;
    private AIAnswerStatus aiAnswerStatus;
    private String expertComment;
    private String warningSimilarCases;
    private boolean ownerData;
    private LocalDateTime createdAt;
}