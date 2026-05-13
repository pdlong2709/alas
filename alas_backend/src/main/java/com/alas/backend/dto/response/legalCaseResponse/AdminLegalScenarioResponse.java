package com.alas.backend.dto.response.legalCaseResponse;

import com.alas.backend.common.enums.LegalCategory;
import com.alas.backend.common.enums.ScenarioStatus;
import com.alas.backend.dto.response.userResponse.ExpertBriefDetailResponse;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class AdminLegalScenarioResponse {
    private long id;
    private String scenarioNumber;
    private String title;
    private String summary;
    private String situationDescription;
    private String legalQuestion;
    private String legalAnalysis;
    private String answer;
    private List<ScenarioReferenceResponse> relatedLaws;
    private LegalCategory category;
    private ScenarioStatus scenarioStatus;
    private boolean assignedToAi;
    private String reasonForCancelling;
    private String rejectReason;
    private String reasonForDeleting;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime submittedAt;
    private ExpertBriefDetailResponse owner;
}
