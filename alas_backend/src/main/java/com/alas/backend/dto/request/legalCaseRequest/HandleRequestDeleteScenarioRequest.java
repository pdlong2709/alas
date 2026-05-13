package com.alas.backend.dto.request.legalCaseRequest;

import com.alas.backend.common.enums.HandleDeleteUnAssignActionType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class HandleRequestDeleteScenarioRequest {
    private Long scenarioId;
    private HandleDeleteUnAssignActionType handleActionType;
}
