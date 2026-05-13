package com.alas.backend.dto.request.legalReferenceRequest;

import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class UpdateSubRelationshipRequest {

    private Long mappingId;
    private Integer groupId;
    private List<ReferenceUnit> sourceUnits;
    private List<ReferenceUnit> targetUnits;
}