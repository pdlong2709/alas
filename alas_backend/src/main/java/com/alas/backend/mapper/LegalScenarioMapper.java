package com.alas.backend.mapper;

import com.alas.backend.common.enums.ScenarioReferenceType;
import com.alas.backend.dto.request.legalCaseRequest.CreateScenarioRequest;
import com.alas.backend.dto.response.legalCaseResponse.*;
import com.alas.backend.dto.response.userResponse.ExpertBriefDetailResponse;
import com.alas.backend.model.LegalScenario;
import com.alas.backend.model.ScenarioLegalReference;
import com.alas.backend.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;

import java.util.ArrayList;
import java.util.List;

public class LegalScenarioMapper {
    public static LegalScenarioResponse toLegalScenarioResponse(LegalScenario legalScenario) {
        LegalScenarioResponse legalScenarioResponse = new LegalScenarioResponse();
        legalScenarioResponse.setId(legalScenario.getId());
        legalScenarioResponse.setScenarioNumber(legalScenario.getScenarioNumber());
        legalScenarioResponse.setTitle(legalScenario.getTitle());
        legalScenarioResponse.setSummary(legalScenario.getSummary());
        legalScenarioResponse.setSituationDescription(legalScenario.getSituationDescription());
        legalScenarioResponse.setLegalQuestion(legalScenario.getLegalQuestion());
        legalScenarioResponse.setLegalAnalysis(legalScenario.getLegalAnalysis());
        legalScenarioResponse.setAnswer(legalScenario.getAnswer());
        List<ScenarioReferenceResponse> scenarioReferencesResponse = new ArrayList<>();
        if(legalScenario.getLegalReferences() != null){
            for(ScenarioLegalReference scenarioLegalReference : legalScenario.getLegalReferences()){
                scenarioReferencesResponse.add(toScenarioReferenceResponse(scenarioLegalReference));
            }
        }
        legalScenarioResponse.setRelatedLaws(scenarioReferencesResponse);
        legalScenarioResponse.setCategory(legalScenario.getCategory());
        legalScenarioResponse.setScenarioStatus(legalScenario.getScenarioStatus());
        legalScenarioResponse.setAssignedToAi(legalScenario.getAssignedToAi());
        legalScenarioResponse.setReasonForCancelling(legalScenario.getReasonForCancelling());
        legalScenarioResponse.setRejectReason(legalScenario.getRejectReason());
        legalScenarioResponse.setCreatedAt(legalScenario.getCreatedAt());
        legalScenarioResponse.setUpdatedAt(legalScenario.getUpdatedAt());
        legalScenarioResponse.setSubmittedAt(legalScenario.getSubmittedAt());
        return legalScenarioResponse;
    }

    public static Page<LegalScenarioResponse> toLegalScenarioResponsePage(Page<LegalScenario> page) {
        return page.map(LegalScenarioMapper::toLegalScenarioResponse);
    }

    public static ScenarioReferenceResponse toScenarioReferenceResponse(ScenarioLegalReference ref) {
        if (ref == null) {
            return null;
        }

        ScenarioReferenceResponse response = new ScenarioReferenceResponse();
        response.setType(ref.getReferenceType());
        response.setScenarioId(ref.getScenario() != null ? ref.getScenario().getId() : null);
        response.setDocumentId(ref.getDocument() != null ? ref.getDocument().getId() : null);
        response.setChapterId(ref.getChapter() != null ? ref.getChapter().getId() : null);
        response.setSectionId(ref.getSection() != null ? ref.getSection().getId() : null);
        response.setArticleId(ref.getArticle() != null ? ref.getArticle().getId() : null);
        response.setClauseId(ref.getClause() != null ? ref.getClause().getId() : null);
        response.setDisplayText(ref.getDisplayText());

        return response;
    }

    public static List<ScenarioReferenceResponse> toScenarioReferenceResponseList(List<ScenarioLegalReference> scenarioLegalReferences) {
        return scenarioLegalReferences.stream()
                .map(LegalScenarioMapper::toScenarioReferenceResponse)
                .toList();
    }

    public static CreateEditSubmitScenarioResponse toCreateEditSubmitScenarioResponse(LegalScenario legalScenario) {
        CreateEditSubmitScenarioResponse createScenarioResponse = new CreateEditSubmitScenarioResponse();
        createScenarioResponse.setId(legalScenario.getId());
        createScenarioResponse.setAnswer(legalScenario.getAnswer());
        createScenarioResponse.setLegalCategory(legalScenario.getCategory());
        createScenarioResponse.setLegalAnalysis(legalScenario.getLegalAnalysis());
        createScenarioResponse.setLegalQuestion(legalScenario.getLegalQuestion());
        createScenarioResponse.setScenarioNumber(legalScenario.getScenarioNumber());
        createScenarioResponse.setSituationDescription(legalScenario.getSituationDescription());
        createScenarioResponse.setSummary(legalScenario.getSummary());
        createScenarioResponse.setTitle(legalScenario.getTitle());
        createScenarioResponse.setUserId(legalScenario.getUser().getId());
        createScenarioResponse.setExpertName(legalScenario.getUser().getFullName());
        createScenarioResponse.setScenarioStatus(legalScenario.getScenarioStatus());
        createScenarioResponse.setCreatedAt(legalScenario.getCreatedAt());
        createScenarioResponse.setUpdatedAt(legalScenario.getUpdatedAt());
        return createScenarioResponse;
    }

    public static LegalScenario toLegalScenario(CreateScenarioRequest createScenarioRequest) {
        LegalScenario legalScenario = new LegalScenario();
        legalScenario.setTitle(createScenarioRequest.getTitle());
        legalScenario.setSummary(createScenarioRequest.getSummary());
        legalScenario.setSituationDescription(createScenarioRequest.getSituationDescription());
        legalScenario.setLegalQuestion(createScenarioRequest.getLegalQuestion());
        legalScenario.setLegalAnalysis(createScenarioRequest.getLegalAnalysis());
        legalScenario.setAnswer(createScenarioRequest.getAnswer());
        legalScenario.setCategory(createScenarioRequest.getLegalCategory());
        return legalScenario;
    }

    public static AdminLegalScenarioResponse toAdminLegalScenarioResponse(LegalScenario legalScenario) {
        AdminLegalScenarioResponse adminLegalScenarioResponse = new AdminLegalScenarioResponse();

        adminLegalScenarioResponse.setId(legalScenario.getId());
        adminLegalScenarioResponse.setScenarioNumber(legalScenario.getScenarioNumber());
        adminLegalScenarioResponse.setTitle(legalScenario.getTitle());
        adminLegalScenarioResponse.setSummary(legalScenario.getSummary());
        adminLegalScenarioResponse.setSituationDescription(legalScenario.getSituationDescription());
        adminLegalScenarioResponse.setLegalQuestion(legalScenario.getLegalQuestion());
        adminLegalScenarioResponse.setLegalAnalysis(legalScenario.getLegalAnalysis());
        adminLegalScenarioResponse.setAnswer(legalScenario.getAnswer());
        List<ScenarioReferenceResponse> scenarioReferencesResponse = new ArrayList<>();
        if(legalScenario.getLegalReferences() != null){
            for(ScenarioLegalReference scenarioLegalReference : legalScenario.getLegalReferences()){
                scenarioReferencesResponse.add(toScenarioReferenceResponse(scenarioLegalReference));
            }
        }
        adminLegalScenarioResponse.setRelatedLaws(scenarioReferencesResponse);
        adminLegalScenarioResponse.setCategory(legalScenario.getCategory());
        adminLegalScenarioResponse.setScenarioStatus(legalScenario.getScenarioStatus());
        adminLegalScenarioResponse.setAssignedToAi(legalScenario.getAssignedToAi());
        adminLegalScenarioResponse.setReasonForCancelling(legalScenario.getReasonForCancelling());
        adminLegalScenarioResponse.setRejectReason(legalScenario.getRejectReason());
        adminLegalScenarioResponse.setReasonForDeleting(legalScenario.getReasonForDeleting());
        adminLegalScenarioResponse.setCreatedAt(legalScenario.getCreatedAt());
        adminLegalScenarioResponse.setUpdatedAt(legalScenario.getUpdatedAt());
        adminLegalScenarioResponse.setSubmittedAt(legalScenario.getSubmittedAt());
        if (legalScenario.getUser() != null) {
            User user = legalScenario.getUser();
            ExpertBriefDetailResponse ownerResponse = new ExpertBriefDetailResponse();
            ownerResponse.setId(user.getId());
            ownerResponse.setEmail(user.getEmail());
            ownerResponse.setPhone(user.getPhone());
            ownerResponse.setFullName(user.getFullName());
            if (user.getProfile() != null) {
                ownerResponse.setProfession(user.getProfile().getProfession());
                ownerResponse.setSpecialization(user.getProfile().getSpecialization());
            }
            adminLegalScenarioResponse.setOwner(ownerResponse);
        }

        return adminLegalScenarioResponse;
    }

    public static Page<AdminLegalScenarioResponse> toAdminLegalScenarioResponsePage(Page<LegalScenario> page) {
        return page.map(LegalScenarioMapper::toAdminLegalScenarioResponse);
    }
}
