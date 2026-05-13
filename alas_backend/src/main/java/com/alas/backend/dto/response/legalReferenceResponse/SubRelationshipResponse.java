package com.alas.backend.dto.response.legalReferenceResponse;

import com.alas.backend.dto.request.legalReferenceRequest.ReferenceUnit;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.util.List;

@Builder
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SubRelationshipResponse {
    private Long id;
    private Integer groupId;
    private List<ReferenceUnit> sourceUnits;
    private List<ReferenceUnit> targetUnits;
    private String relationshipType;
    private LocalDate effectiveDate;
    private String note;
}