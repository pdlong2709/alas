package com.alas.backend.controller.LegalCaseController;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.legalCaseRequest.DetailPrecedentRequest;
import com.alas.backend.dto.request.legalCaseRequest.FilterPrecedentRequest;
import com.alas.backend.dto.request.legalCaseRequest.GetAllValidPrecedentRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.legalCaseResponse.PrecedentResponse;
import com.alas.backend.service.core.PrecedentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/alas/precedents")
@RequiredArgsConstructor
public class PrecedentController {
    private final PrecedentService precedentService;

    @GetMapping
    public ApiResponse<List<PrecedentResponse>> getAllPrecedents() {
        return ApiResponse.success(MessageCode.GET_ALL_PRECEDENT_SUCCESS.getMessage(),  precedentService.getAllPrecedents());
    }

    @GetMapping("/valid")
    public ApiResponse<Page<PrecedentResponse>> getAllValidPrecedents(@RequestBody GetAllValidPrecedentRequest request) {
        return ApiResponse.success(MessageCode.GET_ALL_PRECEDENT_SUCCESS.getMessage(),  precedentService.getAllValidPrecedents(request));
    }

    @PostMapping("/detail")
    public ApiResponse<PrecedentResponse> getDetailPrecedent (@Valid @RequestBody DetailPrecedentRequest detailPrecedentRequest) {
        return ApiResponse.success(MessageCode.GET_DETAIL_PRECEDENT_SUCCESS.getMessage(), precedentService.getDetailPrecedent(detailPrecedentRequest));
    }

    @PostMapping("/filterPrecedent")
    public ApiResponse<Page<PrecedentResponse>> filterPrecedent (@Valid @RequestBody FilterPrecedentRequest filterPrecedentRequest) {
        return ApiResponse.success(MessageCode.FILTER_PRECEDENT_SUCCESS.getMessage(), precedentService.filterPrecedent(filterPrecedentRequest));
    }
}
