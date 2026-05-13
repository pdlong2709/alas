package com.alas.backend.dto.request.legalCaseRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class LegalScenarioByUserRequest {
    private long id;
    private int page;
    private int size;
}
