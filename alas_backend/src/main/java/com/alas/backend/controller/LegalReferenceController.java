package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.legalReferenceRequest.*;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.legalReferenceResponse.*;
import com.alas.backend.service.core.LegalReferenceService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/alas/references")
public class LegalReferenceController {
    private final LegalReferenceService legalReferenceService;

    @PostMapping("/getAllRelationships")
    public ApiResponse<GetAllRelationshipResponse> getAllRelationships(@RequestBody GetAllRelationshipRequest request) {
        return ApiResponse.success(MessageCode.GET_ALL_RELATIONSHIPS_SUCCESS.getMessage(), legalReferenceService.getAllRelationships(request));
    }

    @PostMapping("/createRelationship")
    public ApiResponse<CreateRelationshipResponse> createRelationship(@RequestBody CreateRelationshipRequest request) {
        return ApiResponse.success(MessageCode.CREATE_RELATIONSHIP_SUCCESS.getMessage(), legalReferenceService.createRelationship(request));
    }

    @PostMapping("/updateRelationship")
    public ApiResponse<UpdateRelationshipResponse> updateRelationship(@RequestBody UpdateRelationshipRequest request) {
        return ApiResponse.success(MessageCode.UPDATE_RELATIONSHIP_SUCCESS.getMessage(), legalReferenceService.updateRelationship(request));
    }

    @PostMapping("/deleteRelationship")
    public ApiResponse<Void> deleteRelationship(@RequestBody DeleteRelationshipRequest request) {
        legalReferenceService.deleteRelationship(request);
        return ApiResponse.success(MessageCode.DELETE_RELATIONSHIP_SUCCESS.getMessage(), null);
    }

    @PostMapping("/getSubRelationships")
    public ApiResponse<List<SubRelationshipResponse>> getSubRelationships(@RequestBody GetSubRelationshipsRequest request) {
        return ApiResponse.success(MessageCode.GET_SUB_RELATIONSHIP_SUCCESS.getMessage(), legalReferenceService.getSubRelationships(request));
    }

    @PostMapping("/createSubRelationship")
    public ApiResponse<SubRelationshipResponse> createSubRelationship(@RequestBody CreateSubRelationshipRequest request) {
        return ApiResponse.success(MessageCode.CREATE_SUB_RELATIONSHIP_SUCCESS.getMessage(), legalReferenceService.createSubRelationship(request));
    }

    @PostMapping("/updateSubRelationship")
    public ApiResponse<SubRelationshipResponse> updateSubRelationship(@RequestBody UpdateSubRelationshipRequest request) {
        return ApiResponse.success(MessageCode.UPDATE_SUB_RELATIONSHIP_SUCCESS.getMessage(), legalReferenceService.updateSubRelationship(request));
    }

    @PostMapping("/deleteSubRelationship")
    public ApiResponse<Void> deleteSubRelationship(@RequestBody DeleteSubRelationRequest request) {
        legalReferenceService.deleteSubRelationship(request);
        return ApiResponse.success(MessageCode.DELETE_SUB_RELATIONSHIP_SUCCESS.getMessage(), null);
    }

    @PostMapping("/getUnitRelationships")
    public ApiResponse<GetUnitRelationshipsResponse> getUnitRelationships(@RequestBody GetUnitRelationshipsRequest request) {
        return ApiResponse.success(MessageCode.GET_UNIT_RELATIONSHIPS_SUCCESS.getMessage(), legalReferenceService.getUnitRelationships(request));
    }
}