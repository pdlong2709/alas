package com.alas.backend.dto.request.legalCaseRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class EditListReferenceScenarioRequest {
    private Long userId;
    private Long scenarioId;
    private List<ScenarioLegalReferenceRequest> references;
}
