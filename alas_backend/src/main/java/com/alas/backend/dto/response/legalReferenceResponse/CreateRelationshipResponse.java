package com.alas.backend.dto.response.legalReferenceResponse;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateRelationshipResponse {
    private Long id;
    private String relationshipType;
}