package com.alas.backend.dto.request.legalReferenceRequest;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.util.List;

@Builder
@NoArgsConstructor
@AllArgsConstructor
@Data
public class CreateRelationshipRequest {
    private Long sourceDocumentId;
    private Long targetDocumentId;
    private String relationshipType;
    private LocalDate effectiveDate;
    private String note;
    private List<SubRelationship> subRelationships;
}