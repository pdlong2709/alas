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
public class GetAllRelationshipResponse {
    private LawByStatusResponse.DocumentInfo document;
    private List<RelationshipInfo> parents;
    private List<RelationshipInfo> children;
}