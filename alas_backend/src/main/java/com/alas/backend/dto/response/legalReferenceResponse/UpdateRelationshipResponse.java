package com.alas.backend.dto.response.legalReferenceResponse;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateRelationshipResponse {
    private Long id;
    private String relationshipType;
    private LocalDate effectiveDate;
    private String note;
}