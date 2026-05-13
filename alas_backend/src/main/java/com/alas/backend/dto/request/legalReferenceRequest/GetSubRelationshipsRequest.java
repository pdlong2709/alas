package com.alas.backend.dto.request.legalReferenceRequest;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GetSubRelationshipsRequest {
    private Long mainRelationshipId;
}