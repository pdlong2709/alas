package com.alas.backend.controller.admin;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.legalCaseRequest.*;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.legalCaseResponse.AdminLegalScenarioResponse;
import com.alas.backend.dto.response.legalCaseResponse.CountScenarioByStatusResponse;
import com.alas.backend.service.core.LegalScenarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/alas/admin/legalScenarios")
@RequiredArgsConstructor
public class AdminLegalScenarioController {
    private final LegalScenarioService legalScenarioService;

    @PostMapping("/filterScenarios")
    public ApiResponse<Page<AdminLegalScenarioResponse>> filterScenarios(@Valid @RequestBody FilterScenarioRequest filterScenarioRequest, Authentication authentication) {
        Long adminId = Long.parseLong(authentication.getName());
        return ApiResponse.success(MessageCode.FILTER_SCENARIO_SUCCESS.getMessage(), legalScenarioService.adminFilterScenarios(filterScenarioRequest, adminId));
    }

    @PostMapping("/reject")
    public ApiResponse<?> rejectLegalScenario(@RequestBody RejectScenarioRequest rejectScenarioRequest) {
        legalScenarioService.rejectScenario(rejectScenarioRequest);
        return ApiResponse.success(MessageCode.REJECT_SCENARIO_SUCCESS.getMessage(), null);
    }

    @PostMapping("/approve")
    public ApiResponse<?> approveLegalScenario(@RequestBody ApproveScenarioRequest approveScenarioRequest) {
        legalScenarioService.approveScenario(approveScenarioRequest);
        return ApiResponse.success(MessageCode.APPROVE_SCENARIO_SUCCESS.getMessage(), null);
    }

    @GetMapping("/countByStatus")
    public ApiResponse<List<CountScenarioByStatusResponse>> countScenarioByStatus() {
        return ApiResponse.success(MessageCode.COUNT_SCENARIO_SUCCESS.getMessage(), legalScenarioService.countScenarioByStatusAdmin());
    }

    @PostMapping("/handleRequestDeleteScenario")
    public ApiResponse<?> handleRequestDeleteScenario(@RequestBody HandleRequestDeleteScenarioRequest request) {
        legalScenarioService.handleRequestDeleteScenario(request);
        return ApiResponse.success(MessageCode.HANDLE_REQUEST_DELETE_SCENARIO_SUCCESS.getMessage(), null);
    }

    @PostMapping("/handleRequestUnassignScenario")
    public ApiResponse<?> handleRequestUnassignScenario(@RequestBody HandleRequestUnAssignScenarioRequest request){
        legalScenarioService.handleRequestUnassignScenario(request);
        return ApiResponse.success(MessageCode.HANDLE_REQUEST_UNASSIGN_SCENARIO_SUCCESS.getMessage(), null);
    }
}
