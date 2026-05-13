package com.alas.backend.dto.request.legalCaseRequest;

import com.alas.backend.common.enums.HandleDeleteUnAssignActionType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class HandleRequestUnAssignScenarioRequest {
    private Long scenarioId;
    private HandleDeleteUnAssignActionType handleActionType;
}
