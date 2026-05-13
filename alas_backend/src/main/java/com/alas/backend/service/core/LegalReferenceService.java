package com.alas.backend.service.core;

import com.alas.backend.dto.request.legalReferenceRequest.*;
import com.alas.backend.dto.response.legalReferenceResponse.*;

import java.util.List;

public interface LegalReferenceService {
    GetAllRelationshipResponse getAllRelationships(GetAllRelationshipRequest request);
    CreateRelationshipResponse createRelationship(CreateRelationshipRequest request);
    UpdateRelationshipResponse updateRelationship(UpdateRelationshipRequest request);
    void deleteRelationship(DeleteRelationshipRequest request );
    List<SubRelationshipResponse> getSubRelationships(GetSubRelationshipsRequest request);
    SubRelationshipResponse createSubRelationship(CreateSubRelationshipRequest request);
    SubRelationshipResponse updateSubRelationship(UpdateSubRelationshipRequest request);
    void deleteSubRelationship(DeleteSubRelationRequest request);
    GetUnitRelationshipsResponse getUnitRelationships(GetUnitRelationshipsRequest request);
}