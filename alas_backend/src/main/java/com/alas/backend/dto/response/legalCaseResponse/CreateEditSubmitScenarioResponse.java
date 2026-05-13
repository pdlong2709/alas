package com.alas.backend.dto.response.legalCaseResponse;

import com.alas.backend.common.enums.LegalCategory;
import com.alas.backend.common.enums.ScenarioStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class CreateEditSubmitScenarioResponse {
    private long id;
    private String answer;
    private LegalCategory legalCategory;
    private String legalAnalysis;
    private String legalQuestion;
    private String scenarioNumber;
    private String situationDescription;
    private String summary;
    private String title;
    private long userId;
    private String expertName;
    private ScenarioStatus scenarioStatus;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
