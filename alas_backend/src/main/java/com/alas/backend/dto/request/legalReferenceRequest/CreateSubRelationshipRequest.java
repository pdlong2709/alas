package com.alas.backend.dto.request.legalReferenceRequest;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateSubRelationshipRequest {
    private Long mainRelationshipId;
    private List<ReferenceUnit> sourceUnits;
    private List<ReferenceUnit> targetUnits;
}