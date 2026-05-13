package com.alas.backend.dto.request.legalCaseRequest;

import com.alas.backend.common.enums.ReferenceType;
import com.alas.backend.common.enums.ScenarioReferenceType;
import com.alas.backend.model.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ScenarioLegalReferenceRequest {
    private Long userId;
    private Long scenarioId;
    private ScenarioReferenceType referenceType;
    private Long documentId;
    private Long chapterId;
    private Long sectionId;
    private Long articleId;
    private Long clauseId;
}
