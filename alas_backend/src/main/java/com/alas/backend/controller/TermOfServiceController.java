package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.termOfServiceRequest.FilterTermOfServiceRequest;
import com.alas.backend.dto.request.termOfServiceRequest.TermOfServiceByStatusRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.termOfServiceResponse.TermOfServiceResponse;
import com.alas.backend.service.core.TermOfServiceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/alas/termsOfService")
public class TermOfServiceController {
    private final TermOfServiceService termOfServiceService;

    @PostMapping("/status")
    public ApiResponse<List<TermOfServiceResponse>> findTermOfServicesByStatus(@Valid @RequestBody TermOfServiceByStatusRequest termOfServiceByStatusRequest){
        return ApiResponse.success(MessageCode.GET_TERMS_OF_SERVICE_SUCCESS.getMessage(), termOfServiceService.findTermOfServicesByStatus(termOfServiceByStatusRequest));
    }

    @PostMapping("/filterTermOfServices")
    public ApiResponse<List<TermOfServiceResponse>> filterTermOfServices(@Valid @RequestBody FilterTermOfServiceRequest filterTermOfServiceRequest){
        return ApiResponse.success(MessageCode.FILTER_TERMS_OF_SERVICE_SUCCESS.getMessage(), termOfServiceService.filterTermOfServices(filterTermOfServiceRequest));
    }
}
