package com.alas.backend.dto.response.legalCaseResponse;

import com.alas.backend.common.enums.ScenarioStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class CountScenarioByStatusResponse {
    private ScenarioStatus scenarioStatus;
    private long quantity;
}
