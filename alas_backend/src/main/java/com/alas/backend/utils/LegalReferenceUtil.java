package com.alas.backend.utils;

import com.alas.backend.common.enums.ReferenceSide;
import com.alas.backend.common.enums.ReferenceRelationType;
import com.alas.backend.common.enums.ReferenceUnitType;
import com.alas.backend.dto.request.legalReferenceRequest.ReferenceUnit;
import com.alas.backend.dto.request.legalReferenceRequest.SubRelationship;
import com.alas.backend.dto.response.lawResponse.LawByStatusResponse;
import com.alas.backend.dto.response.legalReferenceResponse.*;
import com.alas.backend.model.*;
import com.alas.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
@RequiredArgsConstructor
public class LegalReferenceUtil {

    private final LegalDocumentRepository documentRepository;
    private final LegalReferenceMappingRepository mappingRepository;
    private final LegalReferenceMappingUnitRepository mappingUnitRepository;
    private final LegalChapterRepository chapterRepository;
    private final LegalSectionRepository sectionRepository;
    private final LegalArticleRepository articleRepository;
    private final LegalClauseRepository legalClauseRepository;

    public String getVietnameseRelationType(ReferenceRelationType type) {
        if (type == null) return null;
        switch (type) {
            case GUIDES:
                return "Hướng dẫn";
            case AMENDS:
                return "Sửa đổi";
            case SUPPLEMENTS:
                return "Bổ sung";
            case REPLACES:
                return "Thay thế";
            case INVALIDATES:
                return "Tham chiếu";
            default:
                return null;
        }
    }

    public void saveSubRelationships(LegalReferenceMapping mapping, List<SubRelationship> subRelationships) {
        if (subRelationships == null || subRelationships.isEmpty()) {
            return;
        }

        for (int groupIdx = 0; groupIdx < subRelationships.size(); groupIdx++) {
            SubRelationship sub = subRelationships.get(groupIdx);

            if (sub.getSourceUnits() != null && !sub.getSourceUnits().isEmpty()) {
                List<ReferenceUnit> filteredSource = new ArrayList<>();
                for (ReferenceUnit unit : sub.getSourceUnits()) {
                    if (unit.getType() != null && !unit.getType().equals("DOCUMENT")) {
                        filteredSource.add(unit);
                    }
                }
                if (!filteredSource.isEmpty()) {
                    this.savePathUnits(mapping, filteredSource, ReferenceSide.SOURCE, groupIdx);
                }
            }

            if (sub.getTargetUnits() != null && !sub.getTargetUnits().isEmpty()) {
                List<ReferenceUnit> filteredTarget = new ArrayList<>();
                for (ReferenceUnit unit : sub.getTargetUnits()) {
                    if (unit.getType() != null && !unit.getType().equals("DOCUMENT")) {
                        filteredTarget.add(unit);
                    }
                }
                if (!filteredTarget.isEmpty()) {
                    this.savePathUnits(mapping, filteredTarget, ReferenceSide.TARGET, groupIdx);
                }
            }
        }
    }

    public void addNewSubRelationships(LegalReferenceMapping mapping, List<SubRelationship> newSubRelationships) {
        if (newSubRelationships == null || newSubRelationships.isEmpty()) {
            return;
        }

        Integer maxGroupId = mappingUnitRepository.findMaxGroupIdByMappingId(mapping.getId());
        if (maxGroupId == null) {
            maxGroupId = -1;
        }

        int nextGroupId = maxGroupId + 1;

        for (SubRelationship sub : newSubRelationships) {
            if (sub.getSourceUnits() != null && !sub.getSourceUnits().isEmpty()) {
                List<ReferenceUnit> filteredSource = new ArrayList<>();
                for (ReferenceUnit unit : sub.getSourceUnits()) {
                    if (unit.getType() != null && !unit.getType().equals("DOCUMENT")) {
                        filteredSource.add(unit);
                    }
                }
                if (!filteredSource.isEmpty()) {
                    this.savePathUnits(mapping, filteredSource, ReferenceSide.SOURCE, nextGroupId);
                }
            }

            if (sub.getTargetUnits() != null && !sub.getTargetUnits().isEmpty()) {
                List<ReferenceUnit> filteredTarget = new ArrayList<>();
                for (ReferenceUnit unit : sub.getTargetUnits()) {
                    if (unit.getType() != null && !unit.getType().equals("DOCUMENT")) {
                        filteredTarget.add(unit);
                    }
                }
                if (!filteredTarget.isEmpty()) {
                    this.savePathUnits(mapping, filteredTarget, ReferenceSide.TARGET, nextGroupId);
                }
            }

            nextGroupId++;
        }
    }

    public void savePathUnits(LegalReferenceMapping mapping,
                              List<ReferenceUnit> units,
                              ReferenceSide side,
                              Integer groupId) {
        if (units == null) {
            return;
        }

        for (int i = 0; i < units.size(); i++) {
            ReferenceUnit u = units.get(i);
            LegalReferenceMappingUnit mu = new LegalReferenceMappingUnit();
            mu.setMapping(mapping);
            mu.setSide(side);
            mu.setUnitType(ReferenceUnitType.valueOf(u.getType()));
            mu.setUnitId(u.getId());
            mu.setOrderIndex(i);
            mu.setGroupId(groupId);
            mappingUnitRepository.save(mu);
        }
    }

    public List<List<LegalReferenceMappingUnit>> groupUnitsByPoint(List<LegalReferenceMappingUnit> units) {
        List<List<LegalReferenceMappingUnit>> result = new ArrayList<>();
        List<LegalReferenceMappingUnit> currentGroup = new ArrayList<>();

        for (int i = 0; i < units.size(); i++) {
            LegalReferenceMappingUnit current = units.get(i);

            boolean isPoint = false;
            if (current.getUnitType() == ReferenceUnitType.CLAUSE) {
                String[] meta = this.getNumberAndTitle(current.getUnitType(), current.getUnitId());
                isPoint = meta[0] != null && meta[0].contains(".");
            }

            if (isPoint && !currentGroup.isEmpty()) {
                currentGroup.add(current);
            } else {
                if (!currentGroup.isEmpty()) {
                    result.add(new ArrayList<>(currentGroup));
                }
                currentGroup.clear();
                currentGroup.add(current);
            }
        }

        if (!currentGroup.isEmpty()) {
            result.add(new ArrayList<>(currentGroup));
        }

        return result;
    }

    public SubRelationshipResponse buildSubRelationshipResponse(LegalReferenceMapping mapping,
                                                                List<LegalReferenceMappingUnit> sourceGroup,
                                                                List<LegalReferenceMappingUnit> targetGroup) {
        List<ReferenceUnit> sourceRefUnits = new ArrayList<>();
        List<ReferenceUnit> targetRefUnits = new ArrayList<>();

        if (sourceGroup.isEmpty()) {
            sourceRefUnits.add(this.buildDocumentUnit(mapping.getSourceDocument()));
        } else {
            sourceRefUnits.add(this.buildDocumentUnit(mapping.getSourceDocument()));
            for (LegalReferenceMappingUnit unit : sourceGroup) {
                sourceRefUnits.add(this.buildReferenceUnit(unit));
            }
        }

        if (targetGroup.isEmpty()) {
            targetRefUnits.add(this.buildDocumentUnit(mapping.getTargetDocument()));
        } else {
            targetRefUnits.add(this.buildDocumentUnit(mapping.getTargetDocument()));
            for (LegalReferenceMappingUnit unit : targetGroup) {
                targetRefUnits.add(this.buildReferenceUnit(unit));
            }
        }

        String relationshipType = this.getVietnameseRelationType(mapping.getRelationshipType());

        return SubRelationshipResponse.builder()
                .id(mapping.getId())
                .sourceUnits(sourceRefUnits)
                .targetUnits(targetRefUnits)
                .relationshipType(relationshipType)
                .effectiveDate(mapping.getEffectiveDate())
                .note(mapping.getNote())
                .build();
    }

    private ReferenceUnit buildDocumentUnit(LegalDocument document) {
        ReferenceUnit unit = new ReferenceUnit();
        unit.setType(ReferenceUnitType.DOCUMENT.name());
        unit.setId(document.getId());
        unit.setNumber(document.getDocumentCode());
        unit.setTitle(document.getTitle());
        return unit;
    }

    private ReferenceUnit buildReferenceUnit(LegalReferenceMappingUnit unit) {
        String[] meta = this.getNumberAndTitle(unit.getUnitType(), unit.getUnitId());
        ReferenceUnit refUnit = new ReferenceUnit();
        refUnit.setType(unit.getUnitType().name());
        refUnit.setId(unit.getUnitId());
        refUnit.setNumber(meta[0]);
        refUnit.setTitle(meta[1]);

        if (unit.getUnitType() == ReferenceUnitType.CLAUSE && meta[0] != null && meta[0].contains(".")) {
            refUnit.setIsPoint(true);
        }

        return refUnit;
    }

    public SubRelationshipResponse convertToSubRelationshipResponse(LegalReferenceMapping mapping) {
        List<LegalReferenceMappingUnit> allUnits = mappingUnitRepository
                .findByMappingIdOrderByGroupIdAscSideAscOrderIndexAsc(mapping.getId());

        if (allUnits.isEmpty()) {
            SubRelationshipResponse response = new SubRelationshipResponse();
            response.setId(mapping.getId());
            response.setSourceUnits(List.of(this.buildDocumentUnit(mapping.getSourceDocument())));
            response.setTargetUnits(List.of(this.buildDocumentUnit(mapping.getTargetDocument())));
            response.setRelationshipType(this.getVietnameseRelationType(mapping.getRelationshipType()));
            response.setEffectiveDate(mapping.getEffectiveDate());
            response.setNote(mapping.getNote());
            return response;
        }

        List<LegalReferenceMappingUnit> sourceUnits = new ArrayList<>();
        List<LegalReferenceMappingUnit> targetUnits = new ArrayList<>();

        for (LegalReferenceMappingUnit unit : allUnits) {
            if (unit.getSide() == ReferenceSide.SOURCE) {
                sourceUnits.add(unit);
            } else {
                targetUnits.add(unit);
            }
        }

        sourceUnits.sort(Comparator.comparingInt(LegalReferenceMappingUnit::getOrderIndex));
        targetUnits.sort(Comparator.comparingInt(LegalReferenceMappingUnit::getOrderIndex));

        List<List<LegalReferenceMappingUnit>> groupedSource = this.groupUnitsByPoint(sourceUnits);
        List<List<LegalReferenceMappingUnit>> groupedTarget = this.groupUnitsByPoint(targetUnits);

        if (groupedSource.size() == 1 && groupedTarget.size() == 1) {
            return this.buildSubRelationshipResponse(mapping, groupedSource.get(0), groupedTarget.get(0));
        }

        if (!groupedSource.isEmpty() && !groupedTarget.isEmpty()) {
            return this.buildSubRelationshipResponse(mapping, groupedSource.get(0), groupedTarget.get(0));
        }

        SubRelationshipResponse response = new SubRelationshipResponse();
        response.setId(mapping.getId());
        response.setSourceUnits(List.of(this.buildDocumentUnit(mapping.getSourceDocument())));
        response.setTargetUnits(List.of(this.buildDocumentUnit(mapping.getTargetDocument())));
        response.setRelationshipType(this.getVietnameseRelationType(mapping.getRelationshipType()));
        response.setEffectiveDate(mapping.getEffectiveDate());
        response.setNote(mapping.getNote());
        return response;
    }

    public String[] getNumberAndTitle(ReferenceUnitType type, Long unitId) {
        if (type == null || unitId == null) {
            return new String[]{"", ""};
        }

        if (type == ReferenceUnitType.ARTICLE) {
            Optional<LegalArticle> article = articleRepository.findById(unitId);
            if (article.isPresent()) {
                LegalArticle a = article.get();
                String number = a.getArticleNumber() != null ? String.valueOf(a.getArticleNumber()) : "";
                String title = a.getTitle() != null ? a.getTitle() : "";
                return new String[]{number, title};
            }
            return new String[]{"", ""};
        }

        if (type == ReferenceUnitType.CHAPTER) {
            Optional<LegalChapter> chapter = chapterRepository.findById(unitId);
            if (chapter.isPresent()) {
                LegalChapter c = chapter.get();
                String number = c.getChapterNumber() != null ? String.valueOf(c.getChapterNumber()) : "";
                String title = c.getTitle() != null ? c.getTitle() : "";
                return new String[]{number, title};
            }
            return new String[]{"", ""};
        }

        if (type == ReferenceUnitType.SECTION) {
            Optional<LegalSection> section = sectionRepository.findById(unitId);
            if (section.isPresent()) {
                LegalSection s = section.get();
                String number = s.getSectionNumber() != null ? String.valueOf(s.getSectionNumber()) : "";
                String title = s.getTitle() != null ? s.getTitle() : "";
                return new String[]{number, title};
            }
            return new String[]{"", ""};
        }

        if (type == ReferenceUnitType.CLAUSE) {
            Optional<LegalClause> clause = legalClauseRepository.findById(unitId);
            if (clause.isPresent()) {
                LegalClause c = clause.get();
                String number = c.getClauseNumber() != null ? c.getClauseNumber() : "";
                String title = c.getContent() != null ? c.getContent() : "";
                return new String[]{number, title};
            }
            return new String[]{"", ""};
        }

        if (type == ReferenceUnitType.DOCUMENT) {
            Optional<LegalDocument> document = documentRepository.findById(unitId);
            if (document.isPresent()) {
                LegalDocument d = document.get();
                String number = d.getDocumentCode() != null ? d.getDocumentCode() : "";
                String title = d.getTitle() != null ? d.getTitle() : "";
                return new String[]{number, title};
            }
            return new String[]{"", ""};
        }

        return new String[]{"", ""};
    }

    public String getUnitDisplayName(ReferenceUnitType type, Long id) {
        if (type == ReferenceUnitType.CHAPTER) {
            Optional<LegalChapter> chapter = chapterRepository.findById(id);
            if (chapter.isPresent()) {
                return "Chương " + chapter.get().getChapterNumber();
            }
            return "";
        }

        if (type == ReferenceUnitType.SECTION) {
            Optional<LegalSection> section = sectionRepository.findById(id);
            if (section.isPresent()) {
                LegalSection s = section.get();
                return s.getSectionNumber() != null ? "Mục " + s.getSectionNumber() : "Mục";
            }
            return "";
        }

        if (type == ReferenceUnitType.ARTICLE) {
            Optional<LegalArticle> article = articleRepository.findById(id);
            if (article.isPresent()) {
                return "Điều " + article.get().getArticleNumber();
            }
            return "";
        }

        if (type == ReferenceUnitType.CLAUSE) {
            Optional<LegalClause> clause = legalClauseRepository.findById(id);
            if (clause.isPresent()) {
                LegalClause c = clause.get();
                if (c.getClauseNumber() != null && c.getClauseNumber().contains(".")) {
                    return "Điểm " + c.getClauseNumber();
                }
                return "Khoản " + c.getClauseNumber();
            }
            return "";
        }

        if (type == ReferenceUnitType.DOCUMENT) {
            Optional<LegalDocument> document = documentRepository.findById(id);
            if (document.isPresent()) {
                return document.get().getDocumentCode();
            }
            return "";
        }

        return "";
    }

    public List<LegalReferenceMapping> getAllMappingsForDocument(Long documentId) {
        Set<LegalReferenceMapping> result = new HashSet<>(
                mappingRepository.findBySourceDocumentIdOrTargetDocumentId(documentId, documentId));
        return new ArrayList<>(result);
    }

    public List<UnitRelationship> getChapterRelationships(Long documentId,
                                                          List<LegalReferenceMapping> allMappings) {
        List<LegalChapter> chapters = chapterRepository.findByDocumentId(documentId);
        return this.buildUnitRelationships(chapters, ReferenceUnitType.CHAPTER, allMappings);
    }

    public List<UnitRelationship> getSectionRelationships(Long documentId,
                                                          List<LegalReferenceMapping> allMappings) {
        List<LegalSection> sections = sectionRepository.findByChapter_DocumentId(documentId);
        return this.buildUnitRelationships(sections, ReferenceUnitType.SECTION, allMappings);
    }

    public List<UnitRelationship> getArticleRelationships(Long documentId,
                                                          List<LegalReferenceMapping> allMappings) {
        List<LegalArticle> articles = articleRepository.findBySection_Chapter_DocumentId(documentId);
        return this.buildUnitRelationships(articles, ReferenceUnitType.ARTICLE, allMappings);
    }

    public List<UnitRelationship> getClauseRelationships(Long documentId,
                                                         List<LegalReferenceMapping> allMappings) {
        List<LegalClause> clauses = legalClauseRepository.findByArticle_Section_Chapter_DocumentId(documentId);
        return this.buildUnitRelationships(clauses, ReferenceUnitType.CLAUSE, allMappings);
    }

    private <T> List<UnitRelationship> buildUnitRelationships(
            List<T> entities,
            ReferenceUnitType unitType,
            List<LegalReferenceMapping> allMappings) {

        List<UnitRelationship> result = new ArrayList<>();

        for (T entity : entities) {
            Long unitId = this.getUnitId(entity);
            String unitName = this.getUnitName(entity, unitType);
            String unitTitle = this.getUnitTitle(entity);
            String unitContent = this.getUnitContent(entity);

            List<RelationInfo> relations = new ArrayList<>();

            for (LegalReferenceMapping mapping : allMappings) {
                if (this.isUnitInMapping(mapping, unitType, unitId)) {
                    RelationInfo info = this.extractRelationInfo(mapping, unitType, unitId);
                    if (info != null) {
                        relations.add(info);
                    }
                }
            }

            if (!relations.isEmpty()) {
                UnitInfo unitInfo = new UnitInfo();
                unitInfo.setId(unitId);
                unitInfo.setName(unitName);
                unitInfo.setTitle(unitTitle);
                unitInfo.setContent(unitContent);

                UnitRelationship unitRelationship = new UnitRelationship();
                unitRelationship.setUnit(unitInfo);
                unitRelationship.setRelations(relations);

                result.add(unitRelationship);
            }
        }
        return result;
    }

    private Long getUnitId(Object entity) {
        if (entity instanceof LegalChapter) {
            return ((LegalChapter) entity).getId();
        } else if (entity instanceof LegalSection) {
            return ((LegalSection) entity).getId();
        } else if (entity instanceof LegalArticle) {
            return ((LegalArticle) entity).getId();
        } else if (entity instanceof LegalClause) {
            return ((LegalClause) entity).getId();
        }
        return null;
    }

    private String getUnitName(Object entity, ReferenceUnitType type) {
        if (type == ReferenceUnitType.CHAPTER) {
            LegalChapter c = (LegalChapter) entity;
            return "Chương " + c.getChapterNumber();
        } else if (type == ReferenceUnitType.SECTION) {
            LegalSection s = (LegalSection) entity;
            return s.getSectionNumber() != null ? "Mục " + s.getSectionNumber() : "Mục";
        } else if (type == ReferenceUnitType.ARTICLE) {
            LegalArticle a = (LegalArticle) entity;
            return "Điều " + a.getArticleNumber();
        } else if (type == ReferenceUnitType.CLAUSE) {
            LegalClause c = (LegalClause) entity;
            if (c.getClauseNumber() != null && c.getClauseNumber().contains(".")) {
                return "Điểm " + c.getClauseNumber();
            }
            return "Khoản " + c.getClauseNumber();
        }
        return "";
    }

    private String getUnitTitle(Object entity) {
        if (entity instanceof LegalChapter) {
            return ((LegalChapter) entity).getTitle();
        } else if (entity instanceof LegalSection) {
            return ((LegalSection) entity).getTitle();
        } else if (entity instanceof LegalArticle) {
            return ((LegalArticle) entity).getTitle();
        }
        return null;
    }

    private String getUnitContent(Object entity) {
        if (entity instanceof LegalArticle) {
            LegalArticle a = (LegalArticle) entity;
            String content = a.getContent();
            if (content != null && content.length() > 200) {
                return content.substring(0, 200);
            }
            return content;
        } else if (entity instanceof LegalClause) {
            LegalClause c = (LegalClause) entity;
            String content = c.getContent();
            if (content != null && content.length() > 200) {
                return content.substring(0, 200);
            }
            return content;
        }
        return null;
    }

    public boolean isUnitInMapping(LegalReferenceMapping mapping, ReferenceUnitType type, Long unitId) {
        List<LegalReferenceMappingUnit> units = mappingUnitRepository.findByMapping_Id(mapping.getId());
        for (LegalReferenceMappingUnit unit : units) {
            if (unit.getUnitType() == type && unit.getUnitId().equals(unitId)) {
                return true;
            }
        }
        return false;
    }

    public RelationInfo extractRelationInfo(LegalReferenceMapping mapping,
                                            ReferenceUnitType currentType,
                                            Long currentUnitId) {
        List<LegalReferenceMappingUnit> allUnits = mappingUnitRepository.findByMapping_Id(mapping.getId());

        Integer currentGroupId = null;
        boolean isSource = false;

        for (LegalReferenceMappingUnit unit : allUnits) {
            if (unit.getUnitType() == currentType && unit.getUnitId().equals(currentUnitId)) {
                currentGroupId = unit.getGroupId();
                isSource = (unit.getSide() == ReferenceSide.SOURCE);
                break;
            }
        }

        if (currentGroupId == null) {
            return null;
        }

        final Integer groupId = currentGroupId;
        ReferenceSide oppositeSide = isSource ? ReferenceSide.TARGET : ReferenceSide.SOURCE;

        List<LegalReferenceMappingUnit> oppositeUnits = allUnits.stream()
                .filter(u -> u.getSide() == oppositeSide && groupId.equals(u.getGroupId()))
                .sorted(Comparator.comparingInt(LegalReferenceMappingUnit::getOrderIndex))
                .collect(java.util.stream.Collectors.toList());

        if (oppositeUnits.isEmpty()) {
            return null;
        }

        LegalReferenceMappingUnit leaf = oppositeUnits.get(oppositeUnits.size() - 1);
        String targetUnit = this.getUnitDisplayName(leaf.getUnitType(), leaf.getUnitId());

        LegalDocument oppositeDoc = isSource ? mapping.getTargetDocument() : mapping.getSourceDocument();
        String targetDocument = (oppositeDoc != null) ? oppositeDoc.getDocumentCode() : "";

        RelationInfo info = new RelationInfo();
        info.setRelationType(this.getVietnameseRelationType(mapping.getRelationshipType()));
        info.setTargetDocument(targetDocument);
        info.setTargetUnit(targetUnit);
        info.setEffectiveDate(mapping.getEffectiveDate());
        info.setNote(mapping.getNote());

        return info;
    }

    public LawByStatusResponse.DocumentInfo toDocumentSimpleInfo(LegalDocument document) {
        LawByStatusResponse.DocumentInfo info = new LawByStatusResponse.DocumentInfo();
        info.setId(document.getId());
        info.setDocumentCode(document.getDocumentCode());
        info.setDocumentType(document.getDocumentType());
        info.setTitle(document.getTitle());
        info.setIssuingBody(document.getIssuingBody());
        info.setIssueDate(document.getIssueDate());
        info.setEffectiveDate(document.getEffectiveDate());
        info.setDocumentStatus(document.getStatus());
        return info;
    }

    public List<SubRelationshipResponse> convertToSubRelationshipResponseList(LegalReferenceMapping mapping) {
        List<LegalReferenceMappingUnit> allUnits = mappingUnitRepository
                .findByMappingIdOrderByGroupIdAscSideAscOrderIndexAsc(mapping.getId());

        if (allUnits.isEmpty()) {
            SubRelationshipResponse response = SubRelationshipResponse.builder()
                    .id(mapping.getId())
                    .groupId(0)
                    .sourceUnits(List.of(buildDocumentUnit(mapping.getSourceDocument())))
                    .targetUnits(List.of(buildDocumentUnit(mapping.getTargetDocument())))
                    .relationshipType(getVietnameseRelationType(mapping.getRelationshipType()))
                    .effectiveDate(mapping.getEffectiveDate())
                    .note(mapping.getNote())
                    .build();
            return List.of(response);
        }

        Map<Integer, List<LegalReferenceMappingUnit>> unitsByGroup = new TreeMap<>();
        for (LegalReferenceMappingUnit unit : allUnits) {
            Integer groupId = unit.getGroupId();
            if (groupId == null) {
                groupId = 0;
            }
            unitsByGroup.computeIfAbsent(groupId, k -> new ArrayList<>()).add(unit);
        }

        List<SubRelationshipResponse> responses = new ArrayList<>();

        for (Map.Entry<Integer, List<LegalReferenceMappingUnit>> entry : unitsByGroup.entrySet()) {
            Integer groupId = entry.getKey();
            List<LegalReferenceMappingUnit> groupUnits = entry.getValue();

            List<LegalReferenceMappingUnit> sourceUnits = new ArrayList<>();
            List<LegalReferenceMappingUnit> targetUnits = new ArrayList<>();

            for (LegalReferenceMappingUnit unit : groupUnits) {
                if (unit.getSide() == ReferenceSide.SOURCE) {
                    sourceUnits.add(unit);
                } else if (unit.getSide() == ReferenceSide.TARGET) {
                    targetUnits.add(unit);
                }
            }

            sourceUnits.sort(Comparator.comparingInt(LegalReferenceMappingUnit::getOrderIndex));
            targetUnits.sort(Comparator.comparingInt(LegalReferenceMappingUnit::getOrderIndex));

            List<ReferenceUnit> sourceRefUnits = new ArrayList<>();
            sourceRefUnits.add(buildDocumentUnit(mapping.getSourceDocument()));
            for (LegalReferenceMappingUnit unit : sourceUnits) {
                sourceRefUnits.add(buildReferenceUnit(unit));
            }

            List<ReferenceUnit> targetRefUnits = new ArrayList<>();
            targetRefUnits.add(buildDocumentUnit(mapping.getTargetDocument()));
            for (LegalReferenceMappingUnit unit : targetUnits) {
                targetRefUnits.add(buildReferenceUnit(unit));
            }

            SubRelationshipResponse response = SubRelationshipResponse.builder()
                    .id(mapping.getId())
                    .groupId(groupId)
                    .sourceUnits(sourceRefUnits)
                    .targetUnits(targetRefUnits)
                    .relationshipType(getVietnameseRelationType(mapping.getRelationshipType()))
                    .effectiveDate(mapping.getEffectiveDate())
                    .note(mapping.getNote())
                    .build();

            responses.add(response);
        }

        return responses;
    }

    public SubRelationshipResponse convertToSubRelationshipResponseByGroup(LegalReferenceMapping mapping, Integer groupId) {
        List<LegalReferenceMappingUnit> groupUnits = mappingUnitRepository
                .findByMappingIdAndGroupId(mapping.getId(), groupId);

        if (groupUnits == null || groupUnits.isEmpty()) {
            return SubRelationshipResponse.builder()
                    .id(mapping.getId())
                    .groupId(groupId)
                    .sourceUnits(List.of(buildDocumentUnit(mapping.getSourceDocument())))
                    .targetUnits(List.of(buildDocumentUnit(mapping.getTargetDocument())))
                    .relationshipType(getVietnameseRelationType(mapping.getRelationshipType()))
                    .effectiveDate(mapping.getEffectiveDate())
                    .note(mapping.getNote())
                    .build();
        }

        List<LegalReferenceMappingUnit> sourceUnits = groupUnits.stream()
                .filter(u -> u.getSide() == ReferenceSide.SOURCE)
                .sorted(Comparator.comparingInt(LegalReferenceMappingUnit::getOrderIndex))
                .collect(java.util.stream.Collectors.toList());

        List<LegalReferenceMappingUnit> targetUnits = groupUnits.stream()
                .filter(u -> u.getSide() == ReferenceSide.TARGET)
                .sorted(Comparator.comparingInt(LegalReferenceMappingUnit::getOrderIndex))
                .collect(java.util.stream.Collectors.toList());

        List<ReferenceUnit> sourceRefUnits = new ArrayList<>();
        sourceRefUnits.add(buildDocumentUnit(mapping.getSourceDocument()));
        for (LegalReferenceMappingUnit unit : sourceUnits) {
            sourceRefUnits.add(buildReferenceUnit(unit));
        }

        List<ReferenceUnit> targetRefUnits = new ArrayList<>();
        targetRefUnits.add(buildDocumentUnit(mapping.getTargetDocument()));
        for (LegalReferenceMappingUnit unit : targetUnits) {
            targetRefUnits.add(buildReferenceUnit(unit));
        }

        return SubRelationshipResponse.builder()
                .id(mapping.getId())
                .groupId(groupId)
                .sourceUnits(sourceRefUnits)
                .targetUnits(targetRefUnits)
                .relationshipType(getVietnameseRelationType(mapping.getRelationshipType()))
                .effectiveDate(mapping.getEffectiveDate())
                .note(mapping.getNote())
                .build();
    }
}