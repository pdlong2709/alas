package com.alas.backend.dto.request.legalCaseRequest;

import com.alas.backend.common.enums.LegalCategory;
import com.alas.backend.common.enums.ScenarioStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class FilterScenarioRequest {
    private Long userId;
    private String scenarioNumber;
    private String title;
    private String relatedLaw;
    private LegalCategory category;
    private ScenarioStatus scenarioStatus;
    private int page;
    private int size;
    private Boolean isManagementView = false; // Thêm trường để xác định xem có phải là ở màn expert quản lý hay không
}
