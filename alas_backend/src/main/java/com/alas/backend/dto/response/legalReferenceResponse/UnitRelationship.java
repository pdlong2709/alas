package com.alas.backend.dto.response.legalReferenceResponse;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UnitRelationship {
    private UnitInfo unit;
    private List<RelationInfo> relations;
}