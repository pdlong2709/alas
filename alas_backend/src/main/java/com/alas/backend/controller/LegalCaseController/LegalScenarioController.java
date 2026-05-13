package com.alas.backend.controller.LegalCaseController;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.legalCaseRequest.*;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.legalCaseResponse.*;
import com.alas.backend.service.core.LegalCategoryService;
import com.alas.backend.service.core.LegalScenarioService;
import com.alas.backend.service.core.ScenarioLegalReferenceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/alas/legalScenarios")
@RequiredArgsConstructor
public class LegalScenarioController {
    private final LegalScenarioService legalScenarioService;
    private final LegalCategoryService legalCategoryService;
    private final ScenarioLegalReferenceService scenarioLegalReferenceService;

    @PostMapping("/getAllLegalScenarios")
    public ApiResponse<Page<LegalScenarioResponse>> getLegalScenarios(@Valid @RequestBody GetAllScenariosRequest getAllScenariosRequest) {
        return ApiResponse.success(MessageCode.GET_ALL_LEGAL_SCENARIO_SUCCESS.getMessage(), legalScenarioService.getAllScenarios(getAllScenariosRequest));
    }

    @PostMapping("/getAllScenariosByUser")
    public ApiResponse<Page<LegalScenarioResponse>> getAllLegalScenariosByUser(@Valid @RequestBody LegalScenarioByUserRequest legalScenarioByUserRequest) {
        return ApiResponse.success(MessageCode.GET_ALL_SCENARIOS_BY_USER_SUCCESS.getMessage(), legalScenarioService.getAllLegalScenariosByUser(legalScenarioByUserRequest));
    }

    @GetMapping("/getAllCategories")
    public ApiResponse<List<LegalCategoryResponse>> getAllCategories() {
        return ApiResponse.success(MessageCode.GET_ALL_LEGAL_CATEGORY_SUCCESS.getMessage(), legalCategoryService.getAllLegalCategories());
    }

    @GetMapping("/getAllScenarioReference")
    public ApiResponse<List<ScenarioReferenceResponse>> getAllScenarioReference() {
        return ApiResponse.success(MessageCode.GET_ALL_SCENARIO_REFERENCE_SUCCESS.getMessage(), scenarioLegalReferenceService.getAllScenarioReference());
    }

    @PostMapping("/filterScenarios")
    public ApiResponse<Page<LegalScenarioResponse>> filterScenarios(@Valid @RequestBody FilterScenarioRequest filterScenarioRequest){
        return ApiResponse.success(MessageCode.FILTER_SCENARIO_SUCCESS.getMessage(), legalScenarioService.filterScenarios(filterScenarioRequest));
    }

    @PostMapping("/getDetailScenario")
    public ApiResponse<LegalScenarioResponse> getDetailScenario(@Valid @RequestBody DetailScenarioRequest detailScenarioRequest){
        return ApiResponse.success(MessageCode.GET_DETAIL_SCENARIO_SUCCESS.getMessage(), legalScenarioService.findById(detailScenarioRequest));
    }

    @PostMapping("/createScenario")
    public ApiResponse<CreateEditSubmitScenarioResponse> createScenario(@Valid @RequestBody CreateScenarioRequest createScenarioRequest){
        return ApiResponse.success(MessageCode.CREATE_SCENARIO_SUCCESS.getMessage(), legalScenarioService.createScenario(createScenarioRequest));
    }

    @PostMapping("/editScenario")
    public ApiResponse<CreateEditSubmitScenarioResponse> editScenario(@Valid @RequestBody EditScenarioRequest editScenarioRequest){
        return ApiResponse.success(MessageCode.EDIT_SCENARIO_SUCCESS.getMessage(), legalScenarioService.editScenario(editScenarioRequest));
    }

    @PostMapping("/submitScenario")
    public ApiResponse<CreateEditSubmitScenarioResponse> submitScenario(@Valid @RequestBody SubmitScenarioRequest submitScenarioRequest){
        return ApiResponse.success(MessageCode.SUBMIT_SCENARIO_SUCCESS.getMessage(), legalScenarioService.submitScenario(submitScenarioRequest));
    }

    @PostMapping("/deleteScenario")
    public ApiResponse<?> deleteScenario (@Valid @RequestBody DeleteScenarioRequest deleteScenarioRequest){
        legalScenarioService.deleteScenario(deleteScenarioRequest);
        return ApiResponse.success(MessageCode.DELETE_SCENARIO_SUCCESS.getMessage(), null);
    }

    @PostMapping("/countScenarioByStatus")
    public ApiResponse<List<CountScenarioByStatusResponse>> countScenarioByStatus (@Valid @RequestBody CountScenarioByStatusRequest countScenarioByStatusRequest){
        return ApiResponse.success(MessageCode.COUNT_SCENARIO_SUCCESS.getMessage(), legalScenarioService.countScenarioByStatus(countScenarioByStatusRequest));
    }

    @PostMapping("/createScenarioLegalReference")
    public ApiResponse<ScenarioReferenceResponse> createScenarioLegalReference(@Valid @RequestBody ScenarioLegalReferenceRequest scenarioLegalReferenceRequest){
        return ApiResponse.success(MessageCode.CREATE_SCENARIO_LEGAL_REFERENCE_SUCCESS.getMessage(), scenarioLegalReferenceService.createScenarioLegalReference(scenarioLegalReferenceRequest));
    }

    @PostMapping("/assignScenarioToAI")
    public ApiResponse<?> assignScenarioToAI (@Valid @RequestBody AssignScenarioToAIRequest assignScenarioToAIRequest){
        legalScenarioService.assignScenarioToAI(assignScenarioToAIRequest);
        return ApiResponse.success(MessageCode.ASSIGN_SCENARIO_TO_AI_SUCCESS.getMessage(), null);
    }

    @PostMapping("/unAssignScenarioToAI")
    public ApiResponse<?> unAssignScenarioToAI (@Valid @RequestBody UnAssignScenarioToAIRequest unAssignScenarioToAIRequest){
        legalScenarioService.unAssignScenarioToAI(unAssignScenarioToAIRequest);
        return ApiResponse.success(MessageCode.UNASSIGN_SCENARIO_TO_AI_SUCCESS.getMessage(), null);
    }

    @PostMapping("/editListReferenceScenario")
    public ApiResponse<?> editListReferenceScenario(@Valid @RequestBody EditListReferenceScenarioRequest editListReferenceScenarioRequest){
        scenarioLegalReferenceService.editScenarioReference(editListReferenceScenarioRequest);
        return ApiResponse.success(MessageCode.EDIT_LIST_REFERENCE_SUCCESS.getMessage(), null);
    }

    @PostMapping("/editItemReferenceScenario")
    public ApiResponse<?> editItemReferenceScenario(@Valid @RequestBody EditItemReferenceScenarioRequest editItemReferenceScenarioRequest){
        scenarioLegalReferenceService.editItemReferenceScenario(editItemReferenceScenarioRequest);
        return ApiResponse.success(MessageCode.EDIT_ITEM_REFERENCE_SUCCESS.getMessage(), null);
    }
}
