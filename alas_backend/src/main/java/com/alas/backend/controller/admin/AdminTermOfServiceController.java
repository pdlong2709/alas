package com.alas.backend.controller.admin;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.termOfServiceRequest.*;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.termOfServiceResponse.TermOfServicePagingResponse;
import com.alas.backend.dto.response.termOfServiceResponse.TermOfServiceResponse;
import com.alas.backend.service.core.TermOfServiceService;
import com.alas.backend.dto.response.termOfServiceResponse.TermOfServiceStatisticResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/alas/admin/termsOfService")
public class AdminTermOfServiceController {
    private final TermOfServiceService termOfServiceService;

    @PostMapping("/create")
    public ApiResponse<TermOfServiceResponse> createTermOfService(
            @RequestBody CreateTermOfServiceRequest request,
            Authentication authentication) {
        Long adminId = Long.parseLong(authentication.getName());
        return ApiResponse.success(MessageCode.CREATE_TERM_OF_SERVICE_SUCCESS.getMessage(),
                termOfServiceService.createTermOfService(request, adminId));
    }

    @PostMapping("/edit")
    public ApiResponse<TermOfServiceResponse> editTermOfService(
            @RequestBody EditTermOfServiceRequest request,
            Authentication authentication) {
        Long adminId = Long.parseLong(authentication.getName());
        return ApiResponse.success(MessageCode.EDIT_TERM_OF_SERVICE_SUCCESS.getMessage(),
                termOfServiceService.editTermOfService(request, adminId));
    }

    @PostMapping("/delete")
    public ApiResponse<?> deleteTermOfService(@RequestBody DeleteTermOfServiceRequest request) {
        termOfServiceService.deleteTermOfService(request);
        return ApiResponse.success(MessageCode.DELETE_TERM_OF_SERVICE_SUCCESS.getMessage(), null);
    }

    @PostMapping("/publish")
    public ApiResponse<TermOfServiceResponse> publishTermOfService(@RequestBody PublishTermOfServiceRequest request) {
        return ApiResponse.success(MessageCode.PUBLISH_TERM_OF_SERVICE_SUCCESS.getMessage(),
                termOfServiceService.publishTermOfService(request));
    }

    @GetMapping("/statistics")
    public ApiResponse<TermOfServiceStatisticResponse> getTermOfServiceStatistics() {
        return ApiResponse.success(
                MessageCode.GET_TERM_OF_SERVICE_STATISTIC_SUCCESS.getMessage(),
                termOfServiceService.getTermOfServiceStatistics()
        );
    }

    @PostMapping("/filterTermsOfService")
    public ApiResponse<Page<TermOfServicePagingResponse>> filterTermsOfServiceAdmin(@RequestBody FilterTermOfServiceAdminRequest filterTermOfServiceRequest) {
        return ApiResponse.success(
                MessageCode.FILTER_TERMS_OF_SERVICE_SUCCESS.getMessage(),
                termOfServiceService.filterTermOfServicesAdmin(filterTermOfServiceRequest)
        );
    }

    @GetMapping("/detail/{id}")
    public ApiResponse<TermOfServiceResponse> getTermOfServiceDetail(@PathVariable Long id) {
        return ApiResponse.success(MessageCode.GET_TERM_OF_SERVICE_DETAIL_SUCCESS.getMessage(), termOfServiceService.getTermOfServiceDetail(id));
    }
}
