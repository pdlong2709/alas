package com.alas.backend.service.core;

import com.alas.backend.dto.request.legalCaseRequest.EditListReferenceScenarioRequest;
import com.alas.backend.dto.request.legalCaseRequest.ScenarioLegalReferenceRequest;
import com.alas.backend.dto.request.legalCaseRequest.EditItemReferenceScenarioRequest;
import com.alas.backend.dto.response.legalCaseResponse.ScenarioReferenceResponse;

import java.util.List;

public interface ScenarioLegalReferenceService {
    List<ScenarioReferenceResponse> getAllScenarioReference();
    ScenarioReferenceResponse createScenarioLegalReference(ScenarioLegalReferenceRequest scenarioLegalReferenceRequest);
    void editScenarioReference (EditListReferenceScenarioRequest editReferenceScenarioRequest);
    void editItemReferenceScenario(EditItemReferenceScenarioRequest request);
}
