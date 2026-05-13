package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.privacyPolicyRequest.FilterPrivacyPolicyRequest;
import com.alas.backend.dto.request.privacyPolicyRequest.PrivacyPolicyByStatusRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.privacyPolicyResponse.PrivacyPolicyResponse;
import com.alas.backend.service.core.PrivacyPolicyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/alas/privacyPolicy")
@RequiredArgsConstructor
public class PrivacyPolicyController {
    private  final PrivacyPolicyService privacyPolicyService;

    @PostMapping("/status")
    public ApiResponse<List<PrivacyPolicyResponse>> findPrivacyPoliciesByStatus(@Valid @RequestBody PrivacyPolicyByStatusRequest privacyPolicyByStatusRequest){
        return ApiResponse.success(MessageCode.GET_PRIVACY_POLICY_SUCCESS.getMessage(), privacyPolicyService.findPrivacyPoliciesByStatus(privacyPolicyByStatusRequest));
    }

    @PostMapping("/filterPrivacyPolicies")
    public ApiResponse<List<PrivacyPolicyResponse>> filterPrivacyPolicies(@Valid @RequestBody FilterPrivacyPolicyRequest filterPrivacyPolicyRequest){
        return ApiResponse.success(MessageCode.FILTER_PRIVACY_POLICY_SUCCESS.getMessage(), privacyPolicyService.filterPrivacyPolicies(filterPrivacyPolicyRequest));
    }

}
