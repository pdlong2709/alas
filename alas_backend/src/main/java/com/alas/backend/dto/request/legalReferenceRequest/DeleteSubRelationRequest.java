package com.alas.backend.dto.request.legalReferenceRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class DeleteSubRelationRequest {
    private Long mappingId;
    private Integer groupId;
}
