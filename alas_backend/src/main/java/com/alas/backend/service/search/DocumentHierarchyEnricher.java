package com.alas.backend.service.search;

import com.alas.backend.common.enums.ReferenceSide;
import com.alas.backend.common.enums.ReferenceRelationType;
import com.alas.backend.common.enums.ReferenceUnitType;
import com.alas.backend.model.*;
import com.alas.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DocumentHierarchyEnricher {

    private final LegalReferenceMappingUnitRepository mappingUnitRepo;
    private final LegalArticleRepository articleRepo;
    private final LegalClauseRepository clauseRepo;
    private final LegalDocumentRepository documentRepo;

    private static final Pattern POINT_PATTERN = Pattern.compile("^\\d+\\.[a-z]$");

    public List<HierarchyEnrichedArticle> enrich(List<LegalArticle> articles) {
        if (articles == null || articles.isEmpty()) return new ArrayList<>();

        List<HierarchyEnrichedArticle> result = new ArrayList<>();
        for (LegalArticle article : articles) {
            try {
                result.add(enrichSingleArticle(article));
            } catch (Exception e) {
                result.add(buildFallback(article));
            }
        }
        return result;
    }

    private HierarchyEnrichedArticle enrichSingleArticle(LegalArticle article) {
        List<LegalClause> primaryClauses =
                clauseRepo.findByArticle_IdOrderByClauseNumberAsc(article.getId());

        Map<Long, LegalReferenceMapping> mappingMap = new LinkedHashMap<>();

        collectMappings(mappingMap, ReferenceUnitType.ARTICLE, article.getId());

        for (LegalClause clause : primaryClauses) {
            collectMappings(mappingMap, ReferenceUnitType.CLAUSE, clause.getId());

            List<LegalClause> points = clauseRepo.findPointsByParentClauseNumber(
                    clause.getArticle().getId(), clause.getClauseNumber());
            for (LegalClause point : points) {
                collectMappings(mappingMap, ReferenceUnitType.POINT, point.getId());
            }
        }

        List<HierarchyEnrichedArticle.RelatedArticleContext> contexts = new ArrayList<>();
        for (LegalReferenceMapping mapping : mappingMap.values()) {
            HierarchyEnrichedArticle.RelatedArticleContext ctx =
                    resolveContext(mapping, ReferenceUnitType.ARTICLE, article.getId());
            if (ctx != null) contexts.add(ctx);
        }

        LegalDocument doc = findDocumentOfArticle(article.getId());

        return HierarchyEnrichedArticle.builder()
                .primaryArticle(article)
                .primaryClauses(primaryClauses)
                .primaryDocumentTitle(doc != null ? doc.getTitle() : null)
                .primaryDocumentCode(doc != null ? doc.getDocumentCode() : null)
                .relatedContexts(contexts)
                .build();
    }

    private void collectMappings(Map<Long, LegalReferenceMapping> acc,
                                 ReferenceUnitType unitType, Long unitId) {
        List<LegalReferenceMappingUnit> units =
                mappingUnitRepo.findByUnitTypeAndUnitId(unitType, unitId);
        for (LegalReferenceMappingUnit mu : units) {
            LegalReferenceMapping m = mu.getMapping();
            acc.putIfAbsent(m.getId(), m);
        }
    }

    private HierarchyEnrichedArticle.RelatedArticleContext resolveContext(
            LegalReferenceMapping mapping,
            ReferenceUnitType currentType,
            Long currentId) {

        List<LegalReferenceMappingUnit> allUnits =
                mappingUnitRepo.findByMapping_Id(mapping.getId());

        Integer targetGroupId = null;
        for (LegalReferenceMappingUnit u : allUnits) {
            if (u.getSide() == ReferenceSide.SOURCE
                    && u.getUnitType() == currentType
                    && u.getUnitId().equals(currentId)) {
                targetGroupId = u.getGroupId();
                break;
            }
        }

        if (targetGroupId == null) return null;

        boolean currentIsSource = false;
        List<LegalReferenceMappingUnit> groupUnits = new ArrayList<>();

        for (LegalReferenceMappingUnit u : allUnits) {
            if (u.getGroupId() != null && u.getGroupId().equals(targetGroupId)) {
                groupUnits.add(u);
                if (u.getSide() == ReferenceSide.SOURCE
                        && u.getUnitType() == currentType
                        && u.getUnitId().equals(currentId)) {
                    currentIsSource = true;
                }
            }
        }

        ReferenceSide oppositeSide = currentIsSource ? ReferenceSide.TARGET : ReferenceSide.SOURCE;

        List<LegalReferenceMappingUnit> oppositeUnits = groupUnits.stream()
                .filter(u -> u.getSide() == oppositeSide)
                .sorted(Comparator.comparingInt(LegalReferenceMappingUnit::getOrderIndex))
                .collect(Collectors.toList());

        if (oppositeUnits.isEmpty()) return null;

        LegalReferenceMappingUnit leaf = oppositeUnits.get(oppositeUnits.size() - 1);
        ReferenceUnitType otherType = leaf.getUnitType();
        Long otherId = leaf.getUnitId();

        List<LegalReferenceMappingUnit> selectedUnits = oppositeUnits;

        switch (otherType) {
            case ARTICLE:
                return resolveFromArticle(otherId, mapping, currentIsSource, selectedUnits);
            case CLAUSE:
                return resolveFromClause(otherId, mapping, currentIsSource, selectedUnits);
            case POINT:
                return resolveFromPoint(otherId, mapping, currentIsSource);
            case SECTION:
                return resolveFromSection(otherId, mapping, currentIsSource, selectedUnits);
            case CHAPTER:
                return resolveFromChapter(otherId, mapping, currentIsSource, selectedUnits);
            case DOCUMENT:
                return resolveFromDocument(otherId, mapping, currentIsSource);
            default:
                return null;
        }
    }

    private HierarchyEnrichedArticle.RelatedArticleContext resolveFromArticle(
            Long articleId,
            LegalReferenceMapping mapping,
            boolean currentIsSource,
            List<LegalReferenceMappingUnit> selectedUnits) {

        Optional<LegalArticle> articleOpt = articleRepo.findById(articleId);
        if (!articleOpt.isPresent()) return null;

        LegalArticle article = articleOpt.get();
        List<LegalClause> allClauses =
                clauseRepo.findByArticle_IdOrderByClauseNumberAsc(articleId);
        List<LegalClause> selectedClauses = resolveSelectedClauses(allClauses, selectedUnits, false);
        List<LegalClause> selectedPoints = resolveSelectedPoints(allClauses, selectedUnits);

        LegalDocument doc = findDocumentOfArticle(articleId);
        return buildContext(article, selectedClauses, selectedPoints,
                null, doc, mapping, currentIsSource);
    }

    private HierarchyEnrichedArticle.RelatedArticleContext resolveFromClause(
            Long clauseId,
            LegalReferenceMapping mapping,
            boolean currentIsSource,
            List<LegalReferenceMappingUnit> selectedUnits) {

        Optional<LegalClause> clauseOpt = clauseRepo.findById(clauseId);
        if (!clauseOpt.isPresent()) return null;

        LegalClause clause = clauseOpt.get();
        if (clause.getArticle() == null) return null;

        LegalArticle article = clause.getArticle();
        List<LegalClause> allClauses =
                clauseRepo.findByArticle_IdOrderByClauseNumberAsc(article.getId());

        List<LegalClause> selectedClauses = new ArrayList<>();
        if (!isPoint(clause)) selectedClauses.add(clause);

        for (LegalReferenceMappingUnit unit : selectedUnits) {
            if (unit.getUnitType() == ReferenceUnitType.CLAUSE) {
                clauseRepo.findById(unit.getUnitId()).ifPresent(c -> {
                    if (c.getArticle() != null
                            && c.getArticle().getId().equals(article.getId())
                            && !isPoint(c)
                            && !selectedClauses.contains(c)) {
                        selectedClauses.add(c);
                    }
                });
            }
        }

        List<LegalClause> selectedPoints = resolveSelectedPoints(allClauses, selectedUnits);
        LegalDocument doc = findDocumentOfArticle(article.getId());
        return buildContext(article, selectedClauses, selectedPoints,
                null, doc, mapping, currentIsSource);
    }

    private HierarchyEnrichedArticle.RelatedArticleContext resolveFromPoint(
            Long pointId,
            LegalReferenceMapping mapping,
            boolean currentIsSource) {

        Optional<LegalClause> pointOpt = clauseRepo.findById(pointId);
        if (!pointOpt.isPresent()) return null;

        LegalClause point = pointOpt.get();
        if (!isPoint(point)) return null;

        LegalClause parentClause = findParentClause(point);
        if (parentClause == null || parentClause.getArticle() == null) return null;

        LegalArticle article = parentClause.getArticle();
        LegalDocument doc = findDocumentOfArticle(article.getId());

        return buildContext(article,
                Collections.singletonList(parentClause),
                Collections.singletonList(point),
                null, doc, mapping, currentIsSource);
    }

    private HierarchyEnrichedArticle.RelatedArticleContext resolveFromSection(
            Long sectionId,
            LegalReferenceMapping mapping,
            boolean currentIsSource,
            List<LegalReferenceMappingUnit> selectedUnits) {

        List<LegalArticle> articles =
                articleRepo.findBySection_IdOrderByArticleNumberAsc(sectionId);
        if (articles.isEmpty()) return null;

        return resolveFromArticleList(articles, selectedUnits, mapping, currentIsSource);
    }

    private HierarchyEnrichedArticle.RelatedArticleContext resolveFromChapter(
            Long chapterId,
            LegalReferenceMapping mapping,
            boolean currentIsSource,
            List<LegalReferenceMappingUnit> selectedUnits) {

        List<LegalArticle> articles =
                articleRepo.findBySection_Chapter_IdOrderByArticleNumberAsc(chapterId);
        if (articles.isEmpty()) return null;

        return resolveFromArticleList(articles, selectedUnits, mapping, currentIsSource);
    }

    private HierarchyEnrichedArticle.RelatedArticleContext resolveFromArticleList(
            List<LegalArticle> allArticles,
            List<LegalReferenceMappingUnit> selectedUnits,
            LegalReferenceMapping mapping,
            boolean currentIsSource) {

        List<LegalArticle> targetArticles = resolveTargetArticles(allArticles, selectedUnits);
        if (targetArticles.isEmpty()) return null;

        LegalArticle primary = targetArticles.get(0);
        List<LegalArticle> siblings = targetArticles.subList(1, targetArticles.size());

        List<LegalClause> allClauses =
                clauseRepo.findByArticle_IdOrderByClauseNumberAsc(primary.getId());
        List<LegalClause> selectedClauses = resolveSelectedClauses(allClauses, selectedUnits, false);
        List<LegalClause> selectedPoints = resolveSelectedPoints(allClauses, selectedUnits);

        LegalDocument doc = findDocumentOfArticle(primary.getId());
        return buildContext(primary, selectedClauses, selectedPoints,
                new ArrayList<>(siblings), doc, mapping, currentIsSource);
    }

    private HierarchyEnrichedArticle.RelatedArticleContext resolveFromDocument(
            Long documentId,
            LegalReferenceMapping mapping,
            boolean currentIsSource) {

        Optional<LegalDocument> docOpt = documentRepo.findById(documentId);
        if (!docOpt.isPresent()) return null;

        return buildContext(null, new ArrayList<>(), new ArrayList<>(),
                null, docOpt.get(), mapping, currentIsSource);
    }

    private boolean isPoint(LegalClause clause) {
        if (clause == null || clause.getClauseNumber() == null) return false;
        return POINT_PATTERN.matcher(clause.getClauseNumber()).matches();
    }

    private LegalClause findParentClause(LegalClause point) {
        if (!isPoint(point)) return null;
        String pointNumber = point.getClauseNumber();
        String parentNumber = pointNumber.substring(0, pointNumber.indexOf('.'));
        return clauseRepo.findByArticle_IdAndClauseNumber(
                point.getArticle().getId(), parentNumber).orElse(null);
    }

    private List<LegalClause> resolveSelectedClauses(
            List<LegalClause> allClauses,
            List<LegalReferenceMappingUnit> selectedUnits,
            boolean includeAllIfEmpty) {

        List<Long> clauseIds = selectedUnits.stream()
                .filter(u -> u.getUnitType() == ReferenceUnitType.CLAUSE)
                .map(LegalReferenceMappingUnit::getUnitId)
                .collect(Collectors.toList());

        if (clauseIds.isEmpty()) {
            if (includeAllIfEmpty) {
                return allClauses.stream().filter(c -> !isPoint(c)).collect(Collectors.toList());
            }
            return new ArrayList<>();
        }

        return allClauses.stream()
                .filter(c -> clauseIds.contains(c.getId()) && !isPoint(c))
                .collect(Collectors.toList());
    }

    private List<LegalClause> resolveSelectedPoints(
            List<LegalClause> allClauses,
            List<LegalReferenceMappingUnit> selectedUnits) {

        List<Long> pointIds = selectedUnits.stream()
                .filter(u -> u.getUnitType() == ReferenceUnitType.POINT)
                .map(LegalReferenceMappingUnit::getUnitId)
                .collect(Collectors.toList());

        if (pointIds.isEmpty()) return new ArrayList<>();

        return allClauses.stream()
                .filter(c -> pointIds.contains(c.getId()) && isPoint(c))
                .collect(Collectors.toList());
    }

    private List<LegalArticle> resolveTargetArticles(
            List<LegalArticle> allArticles,
            List<LegalReferenceMappingUnit> selectedUnits) {

        List<Long> selectedIds = selectedUnits.stream()
                .filter(u -> u.getUnitType() == ReferenceUnitType.ARTICLE)
                .map(LegalReferenceMappingUnit::getUnitId)
                .collect(Collectors.toList());

        if (selectedIds.isEmpty()) return allArticles;

        return allArticles.stream()
                .filter(a -> selectedIds.contains(a.getId()))
                .collect(Collectors.toList());
    }

    private LegalDocument findDocumentOfArticle(Long articleId) {
        Long docId = articleRepo.findDocumentIdByArticleId(articleId);
        if (docId == null) return null;
        return documentRepo.findById(docId).orElse(null);
    }

    private HierarchyEnrichedArticle.RelatedArticleContext buildContext(
            LegalArticle article,
            List<LegalClause> selectedClauses,
            List<LegalClause> selectedPoints,
            List<LegalArticle> siblingArticles,
            LegalDocument doc,
            LegalReferenceMapping mapping,
            boolean currentIsSource) {

        return HierarchyEnrichedArticle.RelatedArticleContext.builder()
                .article(article)
                .selectedClauses(selectedClauses)
                .selectedPoints(selectedPoints)
                .siblingArticles(siblingArticles != null ? siblingArticles : new ArrayList<>())
                .documentTitle(doc != null ? doc.getTitle() : null)
                .documentCode(doc != null ? doc.getDocumentCode() : null)
                .documentType(doc != null && doc.getDocumentType() != null
                        ? doc.getDocumentType().name() : null)
                .relationshipType(mapping.getRelationshipType())
                .relationshipLabel(buildLabel(mapping.getRelationshipType(), currentIsSource))
                .effectiveDate(mapping.getEffectiveDate())
                .note(mapping.getNote())
                .build();
    }

    private String buildLabel(ReferenceRelationType type, boolean currentIsSource) {
        if (type == null) return "";
        switch (type) {
            case GUIDES:
                return currentIsSource ? "Được hướng dẫn bởi" : "Hướng dẫn";
            case AMENDS:
                return currentIsSource ? "Được sửa đổi bởi" : "Sửa đổi";
            case SUPPLEMENTS:
                return currentIsSource ? "Được bổ sung bởi" : "Bổ sung";
            case REPLACES:
                return currentIsSource ? "Được thay thế bởi" : "Thay thế";
            case INVALIDATES:
                return currentIsSource ? "Bị bãi bỏ bởi" : "Bãi bỏ";
            default:
                return "";
        }
    }

    private HierarchyEnrichedArticle buildFallback(LegalArticle article) {
        return HierarchyEnrichedArticle.builder()
                .primaryArticle(article)
                .primaryClauses(clauseRepo.findByArticle_IdOrderByClauseNumberAsc(article.getId()))
                .relatedContexts(new ArrayList<>())
                .build();
    }
}