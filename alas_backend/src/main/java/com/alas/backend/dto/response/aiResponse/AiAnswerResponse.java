package com.alas.backend.dto.response.aiResponse;

import com.alas.backend.dto.response.aiAnswerCitationResponse.AiAnswerCitationResponse;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class AiAnswerResponse {
    private Long id;
    private Long sessionId;
    private Long userMessageId;
    private String analysis;
    private List<SimilarCaseResponse> similarCases;
    private List<String> actionSteps;
    private String warningNote;
    private List<AiAnswerCitationResponse> citations;
    private BigDecimal confidenceLevel;
    private Integer processingTime;
    private String status;
    private String expertComment;
    private String warningSimilarCase;
    private boolean ownerData = true;
    private LocalDateTime createdAt;
}