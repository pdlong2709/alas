package com.alas.backend.dto.response.legalReferenceResponse;

import com.alas.backend.dto.response.lawResponse.LawByStatusResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GetUnitRelationshipsResponse {
    private LawByStatusResponse.DocumentInfo document;
    private List<UnitRelationship> chapters;
    private List<UnitRelationship> sections;
    private List<UnitRelationship> articles;
    private List<UnitRelationship> clauses;
}
