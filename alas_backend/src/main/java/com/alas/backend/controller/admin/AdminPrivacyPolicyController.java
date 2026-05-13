package com.alas.backend.controller.admin;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.privacyPolicyRequest.*;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.privacyPolicyResponse.PrivacyPolicyPagingResponse;
import com.alas.backend.dto.response.privacyPolicyResponse.PrivacyPolicyResponse;
import com.alas.backend.service.core.PrivacyPolicyService;
import com.alas.backend.dto.response.privacyPolicyResponse.PrivacyPolicyStatisticResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/alas/admin/privacyPolicy")
public class AdminPrivacyPolicyController {
    private final PrivacyPolicyService privacyPolicyService;

    @PostMapping("/create")
    public ApiResponse<PrivacyPolicyResponse> createPrivacyPolicy(
            @RequestBody CreatePrivacyPolicyRequest request,
            Authentication authentication) {
        Long adminId = Long.parseLong(authentication.getName());
        return ApiResponse.success(MessageCode.CREATE_PRIVACY_POLICY_SUCCESS.getMessage(),
                privacyPolicyService.createPrivacyPolicy(request, adminId));
    }

    @PostMapping("/edit")
    public ApiResponse<PrivacyPolicyResponse> editPrivacyPolicy(
            @RequestBody EditPrivacyPolicyRequest request,
            Authentication authentication) {
        Long adminId = Long.parseLong(authentication.getName());
        return ApiResponse.success(MessageCode.EDIT_PRIVACY_POLICY_SUCCESS.getMessage(),
                privacyPolicyService.editPrivacyPolicy(request, adminId));
    }

    @PostMapping("/delete")
    public ApiResponse<?> deletePrivacyPolicy(@RequestBody DeletePrivacyPolicyRequest request) {
        privacyPolicyService.deletePrivacyPolicy(request);
        return ApiResponse.success(MessageCode.DELETE_PRIVACY_POLICY_SUCCESS.getMessage(), null);
    }

    @PostMapping("/publish")
    public ApiResponse<PrivacyPolicyResponse> publishPrivacyPolicy(@RequestBody PublishPrivacyPolicyRequest request) {
        return ApiResponse.success(MessageCode.PUBLISH_PRIVACY_POLICY_SUCCESS.getMessage(),
                privacyPolicyService.publishPrivacyPolicy(request));
    }

    @GetMapping("/statistics")
    public ApiResponse<PrivacyPolicyStatisticResponse> getPrivacyPolicyStatistics() {
        return ApiResponse.success(
                MessageCode.GET_PRIVACY_POLICY_STATISTIC_SUCCESS.getMessage(),
                privacyPolicyService.getPrivacyPolicyStatistics()
        );
    }

    @PostMapping("/filterPrivacyPolicies")
    public ApiResponse<Page<PrivacyPolicyPagingResponse>> filterPrivacyPoliciesAdmin(@RequestBody FilterPrivacyPolicyAdminRequest request){
        return ApiResponse.success(MessageCode.FILTER_PRIVACY_POLICY_SUCCESS.getMessage(), privacyPolicyService.filterPrivacyPoliciesAdmin(request));
    }

    @GetMapping("/detail/{id}")
    public ApiResponse<PrivacyPolicyResponse> getPrivacyPolicyDetail(@PathVariable Long id){
        return ApiResponse.success(MessageCode.GET_PRIVACY_POLICY_DETAIL_SUCCESS.getMessage(), privacyPolicyService.getPrivacyPolicyDetail(id));
    }
}
