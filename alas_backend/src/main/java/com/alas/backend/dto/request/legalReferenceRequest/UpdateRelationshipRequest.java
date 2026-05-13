package com.alas.backend.dto.request.legalReferenceRequest;

import com.alas.backend.common.enums.ReferenceRelationType;
import com.alas.backend.common.enums.ReferenceUnitType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateRelationshipRequest {
    private Long relationshipId;
    private String relationshipType;
    private String effectiveDate;
    private String note;
}
