package com.alas.backend.dto.request.legalCaseRequest;

import com.alas.backend.common.enums.ScenarioStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class CountScenarioByStatusRequest {
    private long userId;
}
