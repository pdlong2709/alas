package com.alas.backend.dto.request.legalCaseRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class DeleteScenarioRequest {
    private long scenarioId;
    private long userId;
    private String reasonForDeleting;
}
