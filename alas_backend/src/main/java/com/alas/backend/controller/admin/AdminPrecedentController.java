package com.alas.backend.controller.admin;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.legalCaseRequest.*;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.legalCaseResponse.PrecedentFilterResponse;
import com.alas.backend.dto.response.legalCaseResponse.PrecedentResponse;
import com.alas.backend.dto.response.legalCaseResponse.PrecedentStatisticResponse;
import com.alas.backend.service.core.PrecedentService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/alas/admin/precedents")
@RequiredArgsConstructor
public class AdminPrecedentController {
    private final PrecedentService precedentService;

    @PostMapping("/filterPrecedent")
    public ApiResponse<Page<PrecedentFilterResponse>> filterPrecedentAdmin(@RequestBody FilterPrecedentAdminRequest request){
        return ApiResponse.success(MessageCode.FILTER_PRECEDENT_SUCCESS.getMessage(), precedentService.filterPrecedentAdmin(request));
    }

    @PostMapping("/createPrecedent")
    public ApiResponse<PrecedentResponse> createPrecedent(@RequestBody CreatePrecedentRequest createPrecedentRequest) {
        return ApiResponse.success(MessageCode.CREATE_PRECEDENT_SUCCESS.getMessage(), precedentService.createPrecedent(createPrecedentRequest));
    }

    @PostMapping("/editPrecedent")
    public ApiResponse<PrecedentResponse> editPrecedent(@RequestBody EditPrecedentRequest editPrecedentRequest) {
        return ApiResponse.success(MessageCode.EDIT_PRECEDENT_SUCCESS.getMessage(), precedentService.editPrecedent(editPrecedentRequest));
    }

    @PostMapping("/deletePrecedent")
    public ApiResponse<?> deletePrecedent(@RequestBody DeletePrecedentRequest deletePrecedentRequest) {
        precedentService.deletePrecedent(deletePrecedentRequest);
        return ApiResponse.success(MessageCode.DELETE_PRECEDENT_SUCCESS.getMessage(), null);
    }

    @PostMapping("/publishPrecedent")
    public ApiResponse<?> publishPrecedent(@RequestBody PublishPrecedentRequest request){
        precedentService.publishPrecedent(request);
        return ApiResponse.success(MessageCode.PUBLISH_PRECEDENT_SUCCESS.getMessage(), null);
    }

    @PostMapping("/unPublishPrecedent")
    public ApiResponse<?> unPublishPrecedent(@RequestBody PublishPrecedentRequest request){
        precedentService.unPublishPrecedent(request);
        return ApiResponse.success(MessageCode.UNPUBLISH_PRECEDENT_SUCCESS.getMessage(), null);
    }

    @GetMapping("/statistics")
    public ApiResponse<PrecedentStatisticResponse> getPrecedentStatistics(){
        return ApiResponse.success(MessageCode.GET_PRECEDENT_STATISTICS_SUCCESS.getMessage(), precedentService.getPrecedentStatistics());
    }
}
