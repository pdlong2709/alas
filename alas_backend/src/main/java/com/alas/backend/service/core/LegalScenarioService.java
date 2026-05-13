package com.alas.backend.service.core;

import com.alas.backend.dto.request.legalCaseRequest.*;
import com.alas.backend.dto.response.legalCaseResponse.AdminLegalScenarioResponse;
import com.alas.backend.dto.response.legalCaseResponse.CountScenarioByStatusResponse;
import com.alas.backend.dto.response.legalCaseResponse.CreateEditSubmitScenarioResponse;
import com.alas.backend.dto.response.legalCaseResponse.LegalScenarioResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface LegalScenarioService {
    Page<LegalScenarioResponse> getAllScenarios(GetAllScenariosRequest getAllScenariosRequest);

    Page<LegalScenarioResponse> getAllLegalScenariosByUser(LegalScenarioByUserRequest legalScenarioByUserRequest);

    Page<LegalScenarioResponse> filterScenarios(FilterScenarioRequest filterScenarioRequest);

    Page<AdminLegalScenarioResponse> adminFilterScenarios(FilterScenarioRequest filterScenarioRequest, Long adminId);

    LegalScenarioResponse findById(DetailScenarioRequest detailScenarioRequest);

    CreateEditSubmitScenarioResponse createScenario(CreateScenarioRequest createScenarioRequest);

    CreateEditSubmitScenarioResponse editScenario(EditScenarioRequest editScenarioRequest);

    CreateEditSubmitScenarioResponse submitScenario(SubmitScenarioRequest submitScenarioRequest);

    void deleteScenario(DeleteScenarioRequest deleteScenarioRequest);

    List<CountScenarioByStatusResponse> countScenarioByStatus(CountScenarioByStatusRequest countScenarioByStatusRequest);

    List<CountScenarioByStatusResponse> countScenarioByStatusAdmin();

    void assignScenarioToAI(AssignScenarioToAIRequest assignScenarioToAIRequest);

    void unAssignScenarioToAI(UnAssignScenarioToAIRequest unAssignScenarioToAIRequest);

    void rejectScenario(RejectScenarioRequest rejectScenarioRequest);

    void approveScenario(ApproveScenarioRequest approveScenarioRequest);

    void handleRequestDeleteScenario(HandleRequestDeleteScenarioRequest request);

    void handleRequestUnassignScenario(HandleRequestUnAssignScenarioRequest request);
}
