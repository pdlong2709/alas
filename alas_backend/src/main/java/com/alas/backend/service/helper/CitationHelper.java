package com.alas.backend.service.helper;

import com.alas.backend.common.enums.DocumentType;
import com.alas.backend.dto.response.aiAnswerCitationResponse.AiAnswerCitationResponse;
import com.alas.backend.model.*;
import com.alas.backend.repository.AiAnswerCitationRepository;
import com.alas.backend.repository.LegalArticleRepository;
import com.alas.backend.repository.LegalClauseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Component
@RequiredArgsConstructor
public class CitationHelper {

    private final AiAnswerCitationRepository citationRepository;
    private final LegalArticleRepository legalArticleRepository;
    private final LegalClauseRepository legalClauseRepository;

    @Transactional
    public List<AiAnswerCitationResponse> saveAndEnrichCitations(
            AIAnswer aiAnswer,
            List<AiAnswerCitationResponse> dtoCitations) {

        List<AiAnswerCitationResponse> enrichedList = new ArrayList<>();

        if (dtoCitations == null || dtoCitations.isEmpty()
                || aiAnswer == null || aiAnswer.getId() == null) {
            return enrichedList;
        }

        citationRepository.deleteByAiAnswerId(aiAnswer.getId());

        record CitationKey(int articleNumber, String documentCode) {}

        Map<CitationKey, Set<String>> citationMap = new LinkedHashMap<>();

        for (AiAnswerCitationResponse dto : dtoCitations) {
            if (dto.getLegalArticleNumber() == null) continue;

            String docCode = dto.getDocumentCode() != null
                    ? dto.getDocumentCode().trim()
                    : "";

            CitationKey key = new CitationKey(dto.getLegalArticleNumber(), docCode);
            citationMap.computeIfAbsent(key, k -> new LinkedHashSet<>());

            if (dto.getLegalClauseNumber() == null) {
                citationMap.get(key).add("ALL");
            } else {
                citationMap.get(key).add(dto.getLegalClauseNumber());
            }
        }

        for (Map.Entry<CitationKey, Set<String>> entry : citationMap.entrySet()) {
            CitationKey key = entry.getKey();
            Set<String> requestedClauses = entry.getValue();

            LegalArticle article = findArticle(key.articleNumber(), key.documentCode());
            if (article == null) {
                continue;
            }

            List<LegalClause> allClauses = legalClauseRepository
                    .findByArticle_IdOrderByClauseNumberAsc(article.getId());

            if (allClauses.isEmpty()) {
                saveCitation(aiAnswer, article, null, article.getContent(), enrichedList);
                continue;
            }

            Set<String> clausesToSave = determineClausesToSave(requestedClauses, allClauses);

            for (LegalClause clause : allClauses) {
                if (clausesToSave.contains(clause.getClauseNumber())) {
                    saveCitation(aiAnswer, article, clause, clause.getContent(), enrichedList);
                }
            }
        }

        return enrichedList;
    }

    private LegalArticle findArticle(int articleNumber, String documentCode) {
        List<LegalArticle> candidates = legalArticleRepository.findAllByArticleNumber(articleNumber);

        if (candidates.isEmpty()) return null;

        if (documentCode == null || documentCode.isBlank()) {

            LegalArticle defaultArticle = findDefaultArticle(candidates);
            if (defaultArticle != null) {
                return defaultArticle;
            }

            return candidates.get(0);
        }

        for (LegalArticle article : candidates) {
            String artDocCode = getDocumentCode(article);
            if (documentCode.equalsIgnoreCase(artDocCode)) {
                return article;
            }
        }

        LegalArticle defaultArticle = findDefaultArticle(candidates);
        if (defaultArticle != null) {
            return defaultArticle;
        }

        return null;
    }

    private LegalArticle findDefaultArticle(List<LegalArticle> candidates) {
        for (LegalArticle article : candidates) {
            String docCode = getDocumentCode(article);
            if ("45/2019/QH14".equals(docCode)) {
                return article;
            }
        }

        return null;
    }

    private String getDocumentCode(LegalArticle article) {
        try {
            return article.getSection().getChapter().getDocument().getDocumentCode();
        } catch (Exception e) {
            return "";
        }
    }

    private Set<String> determineClausesToSave(Set<String> requestedClauses,
                                               List<LegalClause> allClauses) {
        Set<String> result = new LinkedHashSet<>();

        if (requestedClauses.contains("ALL")) {
            allClauses.forEach(c -> result.add(c.getClauseNumber()));
            return result;
        }

        for (String requested : requestedClauses) {
            if (requested == null) continue;

            ClauseInfo requestedInfo = parseClauseNumber(requested);
            if (requestedInfo.getClause() == null) {
                result.add(requested);
                continue;
            }

            for (LegalClause clause : allClauses) {
                ClauseInfo clauseInfo = parseClauseNumber(clause.getClauseNumber());
                if (clauseInfo.getClause() != null
                        && clauseInfo.getClause().equals(requestedInfo.getClause())) {
                    result.add(clause.getClauseNumber());
                }
            }
        }

        return result;
    }

    private void saveCitation(AIAnswer aiAnswer, LegalArticle article, LegalClause clause,
                              String quote, List<AiAnswerCitationResponse> enrichedList) {
        String documentTitle = getDocumentTitle(article);
        DocumentType documentType = getDocumentType(article);

        AIAnswerCitation citation = AIAnswerCitation.builder()
                .aiAnswer(aiAnswer)
                .legalArticle(article)
                .legalClause(clause)
                .quote(quote)
                .documentTitle(documentTitle)
                .documentType(documentType)
                .build();

        citationRepository.save(citation);

        enrichedList.add(AiAnswerCitationResponse.builder()
                .aiAnswerId(aiAnswer.getId())
                .legalArticleNumber(article.getArticleNumber())
                .legalClauseNumber(clause != null ? clause.getClauseNumber() : null)
                .quote(quote)
                .documentTitle(documentTitle)
                .documentType(documentType)
                .build());
    }

    private String getDocumentTitle(LegalArticle article) {
        try {
            return article.getSection().getChapter().getDocument().getTitle();
        } catch (Exception e) {
            return "Văn bản pháp luật";
        }
    }

    private DocumentType getDocumentType(LegalArticle article) {
        try {
            return article.getSection().getChapter().getDocument().getDocumentType();
        } catch (Exception e) {
            return null;
        }
    }

    private ClauseInfo parseClauseNumber(String clauseNumber) {
        if (clauseNumber == null || clauseNumber.isBlank()) {
            return new ClauseInfo(null, null);
        }

        String trimmed = clauseNumber.trim();

        if (trimmed.contains(".")) {
            String[] parts = trimmed.split("\\.", 2);
            try {
                return new ClauseInfo(Integer.parseInt(parts[0]),
                        parts.length > 1 ? parts[1] : null);
            } catch (NumberFormatException e) {
                return new ClauseInfo(null, null);
            }
        }

        try {
            return new ClauseInfo(Integer.parseInt(trimmed), null);
        } catch (NumberFormatException e) {
            return new ClauseInfo(null, null);
        }
    }

    private static class ClauseInfo {
        private final Integer clause;
        private final String point;

        ClauseInfo(Integer clause, String point) {
            this.clause = clause;
            this.point = point;
        }

        Integer getClause() { return clause; }
    }
}