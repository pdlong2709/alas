package com.alas.backend.dto.request.legalCaseRequest;

import com.alas.backend.common.enums.LegalCategory;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class EditScenarioRequest {
    private Long scenarioId;
    private Long userId;
    private String answer;
    private LegalCategory legalCategory;
    private String legalAnalysis;
    private String legalQuestion;
    private String situationDescription;
    private String summary;
    private String title;
}
