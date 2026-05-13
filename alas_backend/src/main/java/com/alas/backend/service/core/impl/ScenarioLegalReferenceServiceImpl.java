package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.ScenarioReferenceType;
import com.alas.backend.dto.request.legalCaseRequest.EditListReferenceScenarioRequest;
import com.alas.backend.dto.request.legalCaseRequest.ScenarioLegalReferenceRequest;
import com.alas.backend.dto.request.legalCaseRequest.EditItemReferenceScenarioRequest;
import com.alas.backend.dto.response.legalCaseResponse.ScenarioReferenceResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.LegalScenarioMapper;
import com.alas.backend.model.*;
import com.alas.backend.repository.*;
import com.alas.backend.service.core.ScenarioLegalReferenceService;
import com.alas.backend.utils.EditReferenceScenarioUtil;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class ScenarioLegalReferenceServiceImpl implements ScenarioLegalReferenceService {
    private final ScenarioLegalReferenceRepository scenarioLegalReferenceRepository;
    private final LegalScenarioRepository legalScenarioRepository;
    private final LegalDocumentRepository legalDocumentRepository;
    private final LegalChapterRepository legalChapterRepository;
    private final LegalSectionRepository legalSectionRepository;
    private final LegalArticleRepository legalArticleRepository;
    private final LegalClauseRepository legalClauseRepository;
    private final UserRepository userRepository;
    private final EditReferenceScenarioUtil editReferenceScenarioUtil;

    @Override
    public List<ScenarioReferenceResponse> getAllScenarioReference() {
        List<ScenarioLegalReference> scenarioLegalReferences = scenarioLegalReferenceRepository.findAll();
        List<ScenarioReferenceResponse> result = new ArrayList<>();
        Set<String> duplicateDisplayTextCheck = new HashSet<>();
        for(ScenarioLegalReference item : scenarioLegalReferences){
            String displayText = item.getDisplayText();
            if(!duplicateDisplayTextCheck.contains(displayText)){
                duplicateDisplayTextCheck.add(displayText);
                ScenarioReferenceResponse scenarioReferenceResponse = LegalScenarioMapper.toScenarioReferenceResponse(item);
                result.add(scenarioReferenceResponse);
            }
        }
        return result;
    }

    @Override
    public ScenarioReferenceResponse createScenarioLegalReference(ScenarioLegalReferenceRequest request) {

        if (request.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User foundUser = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (request.getScenarioId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_SCENARIO);
        }

        LegalScenario foundScenario = legalScenarioRepository
                .findById(request.getScenarioId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SCENARIO));

        if (!foundScenario.getUser().getId().equals(foundUser.getId())) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        boolean exists = scenarioLegalReferenceRepository
                .existsByScenario_IdAndDocument_IdAndChapter_IdAndSection_IdAndArticle_IdAndClause_Id(
                        request.getScenarioId(),
                        request.getDocumentId(),
                        request.getArticleId(),
                        request.getClauseId()
                );

        if (exists) {
            throw new BusinessException(ErrorCode.DUPLICATE_SCENARIO_REFERENCE);
        }

        ScenarioLegalReference entity = editReferenceScenarioUtil.buildScenarioLegalReference(request, foundScenario);

        ScenarioLegalReference saved =
                scenarioLegalReferenceRepository.save(entity);

        return LegalScenarioMapper.toScenarioReferenceResponse(saved);
    }

    @Override
    @Transactional
    public void editScenarioReference(EditListReferenceScenarioRequest request) {
        if (request.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User foundUser = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if (request.getScenarioId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_SCENARIO);
        }

        LegalScenario scenario = legalScenarioRepository
                .findById(request.getScenarioId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_SCENARIO));

        if (!scenario.getUser().getId().equals(foundUser.getId())) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        List<ScenarioLegalReference> existingRefs = scenarioLegalReferenceRepository
                .findByScenario_Id(request.getScenarioId());

        List<ScenarioLegalReferenceRequest> requestRefs = request.getReferences();

        if (requestRefs == null) {
            requestRefs = new ArrayList<>();
        }

        Set<String> checkDuplicate = new HashSet<>();

        for (int i = 0; i < requestRefs.size(); i++) {
            ScenarioLegalReferenceRequest req = requestRefs.get(i);
            String key = editReferenceScenarioUtil.buildKeyFromRequest(req);

            if (!checkDuplicate.add(key)) {
                throw new BusinessException(ErrorCode.DUPLICATE_SCENARIO_REFERENCE);
            }
        }

        Set<String> existingKeys = new HashSet<>();
        for (int i = 0; i < existingRefs.size(); i++) {
            ScenarioLegalReference ref = existingRefs.get(i);
            String key = editReferenceScenarioUtil.buildKeyFromEntity(ref);
            existingKeys.add(key);
        }

        Set<String> requestKeys = new HashSet<>();
        for (int i = 0; i < requestRefs.size(); i++) {
            ScenarioLegalReferenceRequest req = requestRefs.get(i);
            String key = editReferenceScenarioUtil.buildKeyFromRequest(req);
            requestKeys.add(key);
        }

        // Xóa
        for (int i = 0; i < existingRefs.size(); i++) {
            ScenarioLegalReference ref = existingRefs.get(i);
            String key = editReferenceScenarioUtil.buildKeyFromEntity(ref);

            if (!requestKeys.contains(key)) {
                scenarioLegalReferenceRepository.delete(ref);
            }
        }

        // thêm
        for (int i = 0; i < requestRefs.size(); i++) {
            ScenarioLegalReferenceRequest req = requestRefs.get(i);
            String key = editReferenceScenarioUtil.buildKeyFromRequest(req);
            if (!existingKeys.contains(key)) {
                ScenarioLegalReference newRef = editReferenceScenarioUtil.buildScenarioLegalReference(req, scenario);
                scenarioLegalReferenceRepository.save(newRef);
            }
        }
    }

    @Override
    @Transactional
    public void editItemReferenceScenario(EditItemReferenceScenarioRequest request) {
        if (request.getReferenceId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_REFERENCE_ID);
        }

        ScenarioLegalReference ref = scenarioLegalReferenceRepository
                .findById(request.getReferenceId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_REFERENCE));

        if (request.getDocumentId() != null) {
            LegalDocument document = legalDocumentRepository
                    .findById(request.getDocumentId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT));
            ref.setDocument(document);
        }

        if (request.getChapterId() != null) {
            LegalChapter chapter = legalChapterRepository
                    .findById(request.getChapterId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_CHAPTER));
            ref.setChapter(chapter);
        } else {
            ref.setChapter(null);
        }

        if (request.getSectionId() != null) {
            LegalSection section = legalSectionRepository
                    .findById(request.getSectionId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_SECTION));
            ref.setSection(section);
        } else {
            ref.setSection(null);
        }

        ref.setReferenceType(request.getReferenceType());

        if (request.getReferenceType() == ScenarioReferenceType.ARTICLE) {
            if (request.getArticleId() == null) {
                throw new BusinessException(ErrorCode.EMPTY_LEGAL_ARTICLE);
            }
            LegalArticle article = legalArticleRepository
                    .findById(request.getArticleId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_ARTICLE));
            ref.setArticle(article);
            ref.setClause(null);
        }
        else if (request.getReferenceType() == ScenarioReferenceType.CLAUSE) {
            if (request.getArticleId() == null || request.getClauseId() == null) {
                throw new BusinessException(ErrorCode.EMPTY_LEGAL_CLAUSE);
            }
            LegalArticle article = legalArticleRepository
                    .findById(request.getArticleId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_ARTICLE));
            LegalClause clause = legalClauseRepository
                    .findById(request.getClauseId())
                    .orElseGet(null);
            ref.setArticle(article);
            ref.setClause(clause);
        }

        ref.setDisplayText(editReferenceScenarioUtil.buildDisplayText(ref));
    }
}
