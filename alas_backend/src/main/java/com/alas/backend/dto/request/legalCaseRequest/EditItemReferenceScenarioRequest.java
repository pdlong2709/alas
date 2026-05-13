package com.alas.backend.dto.request.legalCaseRequest;

import com.alas.backend.common.enums.ScenarioReferenceType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class EditItemReferenceScenarioRequest {
    private Long referenceId;
    private Long documentId;
    private Long chapterId;
    private Long sectionId;
    private Long articleId;
    private Long clauseId;
    private ScenarioReferenceType referenceType;
}