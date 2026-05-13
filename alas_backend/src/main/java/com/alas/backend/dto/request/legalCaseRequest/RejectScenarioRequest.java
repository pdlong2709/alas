package com.alas.backend.dto.request.legalCaseRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class RejectScenarioRequest {
    private Long scenarioId;
    private String reason;
}
