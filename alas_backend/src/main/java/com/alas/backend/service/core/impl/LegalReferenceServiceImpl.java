package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.ReferenceSide;
import com.alas.backend.common.enums.ReferenceRelationType;
import com.alas.backend.common.enums.ReferenceUnitType;
import com.alas.backend.dto.request.legalReferenceRequest.*;
import com.alas.backend.dto.response.legalReferenceResponse.*;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.LegalReferenceMapper;
import com.alas.backend.model.*;
import com.alas.backend.repository.*;
import com.alas.backend.service.core.LegalReferenceService;
import com.alas.backend.utils.LegalReferenceUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class LegalReferenceServiceImpl implements LegalReferenceService {

    private final LegalDocumentRepository documentRepository;
    private final LegalReferenceMappingRepository mappingRepository;
    private final LegalReferenceMappingUnitRepository mappingUnitRepository;
    private final LegalReferenceMapper relationshipMapper;
    private final LegalReferenceUtil referenceUtil;

    private final LegalChapterRepository chapterRepository;
    private final LegalSectionRepository sectionRepository;
    private final LegalArticleRepository articleRepository;
    private final LegalClauseRepository legalClauseRepository;

    @Override
    @Transactional(readOnly = true)
    public GetAllRelationshipResponse getAllRelationships(GetAllRelationshipRequest request) {
        LegalDocument currentDocument = documentRepository.findById(request.getDocumentId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT));

        List<LegalReferenceMapping> allMappings =
                mappingRepository.findBySourceDocumentIdOrTargetDocumentId(
                        request.getDocumentId(), request.getDocumentId());

        List<RelationshipInfo> parents = new ArrayList<>();
        List<RelationshipInfo> children = new ArrayList<>();

        for (LegalReferenceMapping mapping : allMappings) {
            boolean isSource = mapping.getSourceDocument().getId().equals(request.getDocumentId());
            String relationType = referenceUtil.getVietnameseRelationType(mapping.getRelationshipType());

            if (isSource) {
                RelationshipInfo info = relationshipMapper.toRelationshipInfo(
                        mapping, mapping.getTargetDocument(), relationType);
                children.add(info);
            } else {
                RelationshipInfo info = relationshipMapper.toRelationshipInfo(
                        mapping, mapping.getSourceDocument(), relationType);
                parents.add(info);
            }
        }

        children.sort(Comparator.comparing(RelationshipInfo::getEffectiveDate,
                Comparator.nullsLast(Comparator.reverseOrder())));
        parents.sort(Comparator.comparing(RelationshipInfo::getEffectiveDate,
                Comparator.nullsLast(Comparator.reverseOrder())));

        GetAllRelationshipResponse response = new GetAllRelationshipResponse();
        response.setDocument(relationshipMapper.toDocumentInfo(currentDocument));
        response.setParents(parents);
        response.setChildren(children);
        return response;
    }

    @Override
    @Transactional
    public CreateRelationshipResponse createRelationship(CreateRelationshipRequest request) {

        if (request.getRelationshipType() == null || request.getRelationshipType().isBlank()) {
            throw new BusinessException(ErrorCode.INVALID_RELATIONSHIP_TYPE);
        }

        ReferenceRelationType relationType;
        try {
            relationType = ReferenceRelationType.valueOf(request.getRelationshipType());
        } catch (IllegalArgumentException e) {
            throw new BusinessException(ErrorCode.INVALID_RELATIONSHIP_TYPE);
        }

        if (request.getSourceDocumentId() == null || request.getTargetDocumentId() == null) {
            throw new BusinessException(ErrorCode.INVALID_REFERENCE_MISSING_DOCUMENT);
        }

        if (request.getSourceDocumentId().equals(request.getTargetDocumentId())) {
            throw new BusinessException(ErrorCode.INVALID_REFERENCE_SAME_DOCUMENT);
        }

        LegalDocument sourceDoc = documentRepository.findById(request.getSourceDocumentId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT));
        LegalDocument targetDoc = documentRepository.findById(request.getTargetDocumentId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT));

        List<LegalReferenceMapping> duplicateMappings = mappingRepository
                .findBySourceDocumentIdAndTargetDocumentIdAndRelationshipType(
                        request.getSourceDocumentId(),
                        request.getTargetDocumentId(),
                        relationType);

        List<LegalReferenceMapping> reverseDuplicateMappings = mappingRepository
                .findBySourceDocumentIdAndTargetDocumentIdAndRelationshipType(
                        request.getTargetDocumentId(),
                        request.getSourceDocumentId(),
                        relationType);

        if (!duplicateMappings.isEmpty() || !reverseDuplicateMappings.isEmpty()) {
            throw new BusinessException(ErrorCode.DUPLICATE_RELATIONSHIP);
        }

        if (request.getSubRelationships() != null && !request.getSubRelationships().isEmpty()) {
            validateSubRelationshipList(
                    request.getSubRelationships(),
                    request.getSourceDocumentId(),
                    request.getTargetDocumentId()
            );
        }

        LegalReferenceMapping mainMapping = new LegalReferenceMapping();
        mainMapping.setSourceDocument(sourceDoc);
        mainMapping.setTargetDocument(targetDoc);
        mainMapping.setRelationshipType(relationType);
        mainMapping.setEffectiveDate(request.getEffectiveDate());
        mainMapping.setNote(request.getNote());
        mainMapping = mappingRepository.save(mainMapping);

        if (request.getSubRelationships() != null && !request.getSubRelationships().isEmpty()) {
            referenceUtil.saveSubRelationships(mainMapping, request.getSubRelationships());
        }

        CreateRelationshipResponse response = new CreateRelationshipResponse();
        response.setId(mainMapping.getId());
        response.setRelationshipType(request.getRelationshipType());
        return response;
    }

    @Override
    @Transactional
    public UpdateRelationshipResponse updateRelationship(UpdateRelationshipRequest request) {

        LegalReferenceMapping mapping = mappingRepository.findById(request.getRelationshipId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_RELATION));

        ReferenceRelationType newType = null;
        if (request.getRelationshipType() != null && !request.getRelationshipType().isBlank()) {
            try {
                newType = ReferenceRelationType.valueOf(request.getRelationshipType());
            } catch (IllegalArgumentException e) {
                throw new BusinessException(ErrorCode.INVALID_RELATIONSHIP_TYPE);
            }
        }

        LocalDate newEffectiveDate = null;
        if (request.getEffectiveDate() != null && !request.getEffectiveDate().isBlank()) {
            try {
                newEffectiveDate = LocalDate.parse(request.getEffectiveDate());
            } catch (Exception e) {
                throw new BusinessException(ErrorCode.INVALID_EFFECTIVE_DATE_FORMAT);
            }
        }

        if (newType != null && !newType.equals(mapping.getRelationshipType())) {
            List<LegalReferenceMapping> conflictMappings = mappingRepository
                    .findBySourceDocumentIdAndTargetDocumentIdAndRelationshipType(
                            mapping.getSourceDocument().getId(),
                            mapping.getTargetDocument().getId(),
                            newType);

            boolean hasConflict = conflictMappings.stream()
                    .anyMatch(m -> !m.getId().equals(mapping.getId()));

            if (hasConflict) {
                throw new BusinessException(ErrorCode.DUPLICATE_RELATIONSHIP);
            }

            List<LegalReferenceMapping> reverseConflictMappings = mappingRepository
                    .findBySourceDocumentIdAndTargetDocumentIdAndRelationshipType(
                            mapping.getTargetDocument().getId(),
                            mapping.getSourceDocument().getId(),
                            newType);

            if (!reverseConflictMappings.isEmpty()) {
                throw new BusinessException(ErrorCode.DUPLICATE_RELATIONSHIP);
            }
        }

        if (newType != null) {
            mapping.setRelationshipType(newType);
        }
        if (newEffectiveDate != null) {
            mapping.setEffectiveDate(newEffectiveDate);
        }
        if (request.getNote() != null) {
            mapping.setNote(request.getNote());
        }

        mappingRepository.save(mapping);

        UpdateRelationshipResponse response = new UpdateRelationshipResponse();
        response.setId(mapping.getId());
        response.setRelationshipType(mapping.getRelationshipType() != null
                ? mapping.getRelationshipType().name() : null);
        response.setEffectiveDate(mapping.getEffectiveDate());
        response.setNote(mapping.getNote());
        return response;
    }

    @Override
    @Transactional
    public void deleteRelationship(DeleteRelationshipRequest request) {
        mappingRepository.findById(request.getRelationshipId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_RELATION));

        mappingUnitRepository.deleteByMappingId(request.getRelationshipId());
        mappingRepository.deleteById(request.getRelationshipId());
    }

    @Override
    @Transactional(readOnly = true)
    public List<SubRelationshipResponse> getSubRelationships(GetSubRelationshipsRequest request) {
        LegalReferenceMapping mainMapping = mappingRepository.findById(request.getMainRelationshipId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_RELATION));

        return referenceUtil.convertToSubRelationshipResponseList(mainMapping);
    }

    @Override
    @Transactional
    public SubRelationshipResponse createSubRelationship(CreateSubRelationshipRequest request) {

        LegalReferenceMapping mainMapping = mappingRepository.findById(request.getMainRelationshipId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_RELATION));

        Long sourceDocId = mainMapping.getSourceDocument().getId();
        Long targetDocId = mainMapping.getTargetDocument().getId();

        boolean sourceEmpty = request.getSourceUnits() == null || request.getSourceUnits().isEmpty();
        boolean targetEmpty = request.getTargetUnits() == null || request.getTargetUnits().isEmpty();
        if (sourceEmpty && targetEmpty) {
            throw new BusinessException(ErrorCode.INVALID_SUB_RELATIONSHIP_EMPTY_UNITS);
        }

        if (!sourceEmpty) {
            validateReferenceUnits(request.getSourceUnits(), sourceDocId, "sourceUnits");
        }

        if (!targetEmpty) {
            validateReferenceUnits(request.getTargetUnits(), targetDocId, "targetUnits");
        }

        List<LegalReferenceMappingUnit> allExistingUnits = mappingUnitRepository
                .findByMappingIdOrderByGroupIdAscSideAscOrderIndexAsc(mainMapping.getId());

        if (!allExistingUnits.isEmpty()) {
            Set<String> incomingSourceKeys = buildUnitKeySet(request.getSourceUnits());
            Set<String> incomingTargetKeys = buildUnitKeySet(request.getTargetUnits());

            Map<Integer, List<LegalReferenceMappingUnit>> byGroup = new HashMap<>();
            for (LegalReferenceMappingUnit u : allExistingUnits) {
                byGroup.computeIfAbsent(u.getGroupId(), k -> new ArrayList<>()).add(u);
            }

            for (Map.Entry<Integer, List<LegalReferenceMappingUnit>> entry : byGroup.entrySet()) {
                Set<String> existingSourceKeys = new HashSet<>();
                Set<String> existingTargetKeys = new HashSet<>();

                for (LegalReferenceMappingUnit u : entry.getValue()) {
                    String key = u.getUnitType().name() + ":" + u.getUnitId();
                    if (u.getSide() == ReferenceSide.SOURCE) {
                        existingSourceKeys.add(key);
                    } else {
                        existingTargetKeys.add(key);
                    }
                }

                if (incomingSourceKeys.equals(existingSourceKeys)
                        && incomingTargetKeys.equals(existingTargetKeys)) {
                    throw new BusinessException(ErrorCode.DUPLICATE_SUB_RELATIONSHIP);
                }
            }
        }

        List<SubRelationship> subList = new ArrayList<>();
        SubRelationship subReq = new SubRelationship();
        subReq.setSourceUnits(request.getSourceUnits());
        subReq.setTargetUnits(request.getTargetUnits());
        subList.add(subReq);

        referenceUtil.addNewSubRelationships(mainMapping, subList);

        return referenceUtil.convertToSubRelationshipResponse(mainMapping);
    }

    @Override
    @Transactional
    public SubRelationshipResponse updateSubRelationship(UpdateSubRelationshipRequest request) {

        LegalReferenceMapping mapping = mappingRepository.findById(request.getMappingId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_RELATION));

        Integer groupId = request.getGroupId();

        if (groupId == null) {
            throw new BusinessException(ErrorCode.INVALID_SUB_RELATIONSHIP_MISSING_GROUP);
        }

        List<LegalReferenceMappingUnit> existingGroupUnits =
                mappingUnitRepository.findByMappingIdAndGroupId(mapping.getId(), groupId);
        if (existingGroupUnits == null || existingGroupUnits.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_SUB_RELATIONSHIP_GROUP);
        }

        Long sourceDocId = mapping.getSourceDocument().getId();
        Long targetDocId = mapping.getTargetDocument().getId();

        boolean sourceEmpty = request.getSourceUnits() == null || request.getSourceUnits().isEmpty();
        boolean targetEmpty = request.getTargetUnits() == null || request.getTargetUnits().isEmpty();

        if (!sourceEmpty) {
            validateReferenceUnits(request.getSourceUnits(), sourceDocId, "sourceUnits");
        }
        if (!targetEmpty) {
            validateReferenceUnits(request.getTargetUnits(), targetDocId, "targetUnits");
        }

        if (!sourceEmpty || !targetEmpty) {
            List<LegalReferenceMappingUnit> allUnits = mappingUnitRepository
                    .findByMappingIdOrderByGroupIdAscSideAscOrderIndexAsc(mapping.getId());

            Set<String> incomingSourceKeys;
            Set<String> incomingTargetKeys;

            if (!sourceEmpty) {
                incomingSourceKeys = buildUnitKeySet(request.getSourceUnits());
            } else {
                incomingSourceKeys = allUnits.stream()
                        .filter(u -> u.getGroupId().equals(groupId) && u.getSide() == ReferenceSide.SOURCE)
                        .map(u -> u.getUnitType().name() + ":" + u.getUnitId())
                        .collect(java.util.stream.Collectors.toSet());
            }

            if (!targetEmpty) {
                incomingTargetKeys = buildUnitKeySet(request.getTargetUnits());
            } else {
                incomingTargetKeys = allUnits.stream()
                        .filter(u -> u.getGroupId().equals(groupId) && u.getSide() == ReferenceSide.TARGET)
                        .map(u -> u.getUnitType().name() + ":" + u.getUnitId())
                        .collect(java.util.stream.Collectors.toSet());
            }

            Map<Integer, List<LegalReferenceMappingUnit>> byGroup = new HashMap<>();
            for (LegalReferenceMappingUnit u : allUnits) {
                if (!u.getGroupId().equals(groupId)) {
                    byGroup.computeIfAbsent(u.getGroupId(), k -> new ArrayList<>()).add(u);
                }
            }

            for (Map.Entry<Integer, List<LegalReferenceMappingUnit>> entry : byGroup.entrySet()) {
                Set<String> existingSourceKeys = new HashSet<>();
                Set<String> existingTargetKeys = new HashSet<>();

                for (LegalReferenceMappingUnit u : entry.getValue()) {
                    String key = u.getUnitType().name() + ":" + u.getUnitId();
                    if (u.getSide() == ReferenceSide.SOURCE) {
                        existingSourceKeys.add(key);
                    } else {
                        existingTargetKeys.add(key);
                    }
                }

                if (incomingSourceKeys.equals(existingSourceKeys)
                        && incomingTargetKeys.equals(existingTargetKeys)) {
                    throw new BusinessException(ErrorCode.DUPLICATE_SUB_RELATIONSHIP);
                }
            }
        }

        if (!sourceEmpty) {
            mappingUnitRepository.deleteByMappingIdAndGroupIdAndSide(
                    mapping.getId(), groupId, ReferenceSide.SOURCE);
            referenceUtil.savePathUnits(mapping, request.getSourceUnits(), ReferenceSide.SOURCE, groupId);
        }
        if (!targetEmpty) {
            mappingUnitRepository.deleteByMappingIdAndGroupIdAndSide(
                    mapping.getId(), groupId, ReferenceSide.TARGET);
            referenceUtil.savePathUnits(mapping, request.getTargetUnits(), ReferenceSide.TARGET, groupId);
        }

        return referenceUtil.convertToSubRelationshipResponseByGroup(mapping, groupId);
    }

    @Override
    @Transactional
    public void deleteSubRelationship(DeleteSubRelationRequest request) {
        mappingRepository.findById(request.getMappingId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_RELATION));

        mappingUnitRepository.deleteByMappingIdAndGroupId(
                request.getMappingId(), request.getGroupId());
    }

    @Override
    @Transactional(readOnly = true)
    public GetUnitRelationshipsResponse getUnitRelationships(GetUnitRelationshipsRequest request) {
        Long documentId = request.getDocumentId();

        LegalDocument document = documentRepository.findById(documentId)
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT));

        List<LegalReferenceMapping> allMappings = referenceUtil.getAllMappingsForDocument(documentId);

        GetUnitRelationshipsResponse response = new GetUnitRelationshipsResponse();
        response.setDocument(referenceUtil.toDocumentSimpleInfo(document));
        response.setChapters(referenceUtil.getChapterRelationships(documentId, allMappings));
        response.setSections(referenceUtil.getSectionRelationships(documentId, allMappings));
        response.setArticles(referenceUtil.getArticleRelationships(documentId, allMappings));
        response.setClauses(referenceUtil.getClauseRelationships(documentId, allMappings));

        return response;
    }

    private void validateSubRelationshipList(List<SubRelationship> subs,
                                             Long sourceDocId,
                                             Long targetDocId) {
        Set<String> seenPairs = new HashSet<>();

        for (int i = 0; i < subs.size(); i++) {
            SubRelationship sub = subs.get(i);

            boolean sourceEmpty = sub.getSourceUnits() == null || sub.getSourceUnits().isEmpty();
            boolean targetEmpty = sub.getTargetUnits() == null || sub.getTargetUnits().isEmpty();

            if (sourceEmpty && targetEmpty) {
                throw new BusinessException(ErrorCode.INVALID_SUB_RELATIONSHIP_EMPTY_UNITS);
            }

            if (!sourceEmpty) {
                validateReferenceUnits(sub.getSourceUnits(), sourceDocId, "subRelationships[" + i + "].sourceUnits");
            }
            if (!targetEmpty) {
                validateReferenceUnits(sub.getTargetUnits(), targetDocId, "subRelationships[" + i + "].targetUnits");
            }

            String pairKey = buildUnitKeySet(sub.getSourceUnits()) + "|" + buildUnitKeySet(sub.getTargetUnits());
            if (!seenPairs.add(pairKey)) {
                throw new BusinessException(ErrorCode.DUPLICATE_SUB_RELATIONSHIP);
            }
        }
    }

    private void validateReferenceUnits(List<ReferenceUnit> units, Long ownerDocId, String fieldName) {
        if (units == null || units.isEmpty()) return;

        for (int i = 0; i < units.size(); i++) {
            ReferenceUnit unit = units.get(i);
            String prefix = fieldName + "[" + i + "]";

            if (unit.getType() == null || unit.getType().isBlank()) {
                throw new BusinessException(ErrorCode.INVALID_REFERENCE_UNIT_TYPE);
            }

            ReferenceUnitType unitType;
            try {
                unitType = ReferenceUnitType.valueOf(unit.getType());
            } catch (IllegalArgumentException e) {
                throw new BusinessException(ErrorCode.INVALID_REFERENCE_UNIT_TYPE);
            }

            if (unitType == ReferenceUnitType.DOCUMENT) {
                continue;
            }

            if (unit.getId() == null) {
                throw new BusinessException(ErrorCode.INVALID_REFERENCE_UNIT_ID);
            }

            switch (unitType) {
                case CHAPTER -> {
                    var chapter = chapterRepository.findById(unit.getId())
                            .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_REFERENCE_UNIT));
                    if (!chapter.getDocument().getId().equals(ownerDocId)) {
                        throw new BusinessException(ErrorCode.REFERENCE_UNIT_NOT_BELONG_TO_DOCUMENT);
                    }
                }
                case SECTION -> {
                    var section = sectionRepository.findById(unit.getId())
                            .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_REFERENCE_UNIT));
                    if (!section.getChapter().getDocument().getId().equals(ownerDocId)) {
                        throw new BusinessException(ErrorCode.REFERENCE_UNIT_NOT_BELONG_TO_DOCUMENT);
                    }
                }
                case ARTICLE -> {
                    var article = articleRepository.findById(unit.getId())
                            .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_REFERENCE_UNIT));
                    if (!article.getSection().getChapter().getDocument().getId().equals(ownerDocId)) {
                        throw new BusinessException(ErrorCode.REFERENCE_UNIT_NOT_BELONG_TO_DOCUMENT);
                    }
                }
                case CLAUSE -> {
                    var clause = legalClauseRepository.findById(unit.getId())
                            .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_REFERENCE_UNIT));
                    if (!clause.getArticle().getSection().getChapter().getDocument().getId().equals(ownerDocId)) {
                        throw new BusinessException(ErrorCode.REFERENCE_UNIT_NOT_BELONG_TO_DOCUMENT);
                    }
                }
                default -> throw new BusinessException(ErrorCode.INVALID_REFERENCE_UNIT_TYPE);
            }
        }
    }

    private Set<String> buildUnitKeySet(List<ReferenceUnit> units) {
        if (units == null || units.isEmpty()) return Collections.emptySet();
        Set<String> keys = new HashSet<>();
        for (ReferenceUnit u : units) {
            if (u.getType() != null && !u.getType().equals(ReferenceUnitType.DOCUMENT.name())) {
                keys.add(u.getType() + ":" + u.getId());
            }
        }
        return keys;
    }
}