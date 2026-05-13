package com.alas.backend.dto.response.legalCaseResponse;

import com.alas.backend.common.enums.ScenarioReferenceType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ScenarioReferenceResponse {

    private ScenarioReferenceType type;
    private Long scenarioId;
    private Long documentId;
    private Long chapterId;
    private Long sectionId;
    private Long articleId;
    private Long clauseId;
    private String displayText;
}
