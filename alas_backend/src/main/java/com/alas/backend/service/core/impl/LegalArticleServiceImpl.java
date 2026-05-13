package com.alas.backend.service.core.impl;

import com.alas.backend.dto.request.articleRequest.ArticleByDocumentRequest;
import com.alas.backend.dto.request.articleRequest.ArticleBySectionRequest;
import com.alas.backend.dto.request.articleRequest.EditArticleBySectionInListRequest;
import com.alas.backend.dto.request.articleRequest.EditLegalArticleRequest;
import com.alas.backend.dto.request.articleRequest.EditListArticleByChapterRequest;
import com.alas.backend.dto.request.articleRequest.EditListArticleByDocumentRequest;
import com.alas.backend.dto.request.articleRequest.EditListArticleBySectionRequest;
import com.alas.backend.dto.request.articleRequest.EditListClauseByArticleRequest;
import com.alas.backend.dto.request.clauseRequest.EditLegalClauseRequest;
import com.alas.backend.dto.response.articleResponse.ArticleBySectionOrDocumentResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.LegalArticleMapper;
import com.alas.backend.model.LegalArticle;
import com.alas.backend.model.LegalChapter;
import com.alas.backend.model.LegalClause;
import com.alas.backend.model.LegalDocument;
import com.alas.backend.model.LegalSection;
import com.alas.backend.repository.LegalArticleRepository;
import com.alas.backend.repository.LegalChapterRepository;
import com.alas.backend.repository.LegalClauseRepository;
import com.alas.backend.repository.LegalDocumentRepository;
import com.alas.backend.repository.LegalSectionRepository;
import com.alas.backend.service.core.LegalArticleService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class LegalArticleServiceImpl implements LegalArticleService {
    private final LegalDocumentRepository legalDocumentRepository;
    private final LegalChapterRepository legalChapterRepository;
    private final LegalSectionRepository legalSectionRepository;
    private final LegalArticleRepository legalArticleRepository;
    private final LegalClauseRepository legalClauseRepository;

    @Override
    public List<ArticleBySectionOrDocumentResponse> getAllArticlesBySection(ArticleBySectionRequest articleBySectionRequest) {
        if(articleBySectionRequest.getDocumentTitle() == null){
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_DOCUMENT);
        }

        LegalDocument foundDocument = legalDocumentRepository.findByTitle(articleBySectionRequest.getDocumentTitle());

        if(foundDocument == null){
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT);
        }

//        if(articleBySectionRequest.getChapterNumber() == null){
//            throw new BusinessException(ErrorCode.EMPTY_LEGAL_CHAPTER);
//        }

        LegalChapter foundChapter = legalChapterRepository
                .findByDocument_IdAndChapterNumber(foundDocument.getId(), articleBySectionRequest.getChapterNumber());

        if(foundChapter == null){
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_CHAPTER);
        }
        List<LegalArticle> legalArticles = new ArrayList<>();

        if (articleBySectionRequest.getSectionNumber() == null) {
            List<LegalSection> foundSections = legalSectionRepository
                    .findLegalSectionByChapter_Id(foundChapter.getId());

            if (foundSections == null || foundSections.isEmpty()) {
                throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_SECTION);
            }

            for (LegalSection section : foundSections) {
                List<LegalArticle> foundArticles = legalArticleRepository
                        .findLegalArticlesBySection_Id(section.getId());

                if (foundArticles != null && !foundArticles.isEmpty()) {
                    legalArticles.addAll(foundArticles);
                }
            }

            if (legalArticles.isEmpty()) {
                throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_ARTICLE);
            }
        }

        LegalSection foundSection = legalSectionRepository
                .findByChapter_IdAndSectionNumber(foundChapter.getId(), articleBySectionRequest.getSectionNumber());

        if(foundSection == null){
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_SECTION);
        }

        legalArticles = legalArticleRepository.findLegalArticlesBySection_Id(foundSection.getId());

        if(legalArticles == null ||  legalArticles.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_ARTICLE);
        }

        return LegalArticleMapper.toArticleBySectionResponseList(legalArticles);
    }

    @Override
    public List<ArticleBySectionOrDocumentResponse> getAllArticlesByDocument(ArticleByDocumentRequest articleByDocumentRequest) {
        LegalDocument foundLegalDocument = legalDocumentRepository.findByTitle(articleByDocumentRequest.getDocumentTitle());
        if (foundLegalDocument == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT);
        }
        List<LegalChapter> chapters =
                legalChapterRepository.findByDocument_Id(foundLegalDocument.getId());
        if (chapters.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_CHAPTER);
        }
        List<LegalArticle> articles = new ArrayList<>();
        for (LegalChapter chapter : chapters) {
            List<LegalSection> sections = legalSectionRepository.findLegalSectionByChapter_Id(chapter.getId());
            if (sections.isEmpty()) {
                continue;
            }
            for (LegalSection section : sections) {
                List<LegalArticle> foundArticles = legalArticleRepository.findLegalArticlesBySection_Id(section.getId());
                if (!foundArticles.isEmpty()) {
                    articles.addAll(foundArticles);
                }
            }
        }
        if (articles.isEmpty()) {
            throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_ARTICLE);
        }
        return LegalArticleMapper.toArticleBySectionResponseList(articles);
    }

    @Override
    public ArticleBySectionOrDocumentResponse editLegalArticle(EditLegalArticleRequest editLegalArticleRequest) {
        if (editLegalArticleRequest == null || editLegalArticleRequest.getId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_ARTICLE);
        }

        LegalArticle legalArticle = legalArticleRepository
                .findById(editLegalArticleRequest.getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_ARTICLE));

        legalArticle.setArticleNumber(editLegalArticleRequest.getArticleNumber());
        legalArticle.setTitle(editLegalArticleRequest.getTitle());
        legalArticle.setContent(editLegalArticleRequest.getContent());
        legalArticle.setEffectiveFrom(editLegalArticleRequest.getEffectiveFrom());
        legalArticle.setEffectiveTo(editLegalArticleRequest.getEffectiveTo());
        legalArticle.setOrderIndex(editLegalArticleRequest.getOrderIndex());

        LegalArticle updatedArticle = legalArticleRepository.save(legalArticle);
        return LegalArticleMapper.toArticleBySectionResponse(updatedArticle);
    }

    @Override
    public void editListClauseByArticle(EditListClauseByArticleRequest editListClauseByArticleRequest){
        if (editListClauseByArticleRequest == null || editListClauseByArticleRequest.getArticleId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_ARTICLE);
        }

        LegalArticle legalArticle = legalArticleRepository
                .findById(editListClauseByArticleRequest.getArticleId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_ARTICLE));

        List<EditLegalClauseRequest> incomingClauses = editListClauseByArticleRequest.getEditClauseByArticleRequestList();
        if (incomingClauses == null) {
            incomingClauses = List.of();
        }

        List<LegalClause> existingClauses = legalClauseRepository.findLegalClausesByArticle_Id(legalArticle.getId());
        Map<Long, LegalClause> existingClauseById = new HashMap<>();
        for (LegalClause clause : existingClauses) {
            existingClauseById.put(clause.getId(), clause);
        }

        List<LegalClause> clausesToUpsert = new ArrayList<>();
        Set<Long> seenIds = new HashSet<>();
        Set<String> seenClauseNumbers = new HashSet<>();

        for (EditLegalClauseRequest incomingClause : incomingClauses) {
            String normalizedClauseNumber = normalizeClauseNumber(incomingClause.getClauseNumber());
            if (normalizedClauseNumber == null) {
                throw new BusinessException(ErrorCode.EMPTY_LEGAL_CLAUSE);
            }

            if (!seenClauseNumbers.add(normalizedClauseNumber)) {
                throw new BusinessException(ErrorCode.DUPLICATE_LEGAL_CLAUSE_NUMBER);
            }

            if (incomingClause.getContent() == null || incomingClause.getContent().isBlank()) {
                throw new BusinessException(ErrorCode.EMPTY_LEGAL_CLAUSE);
            }

            LegalClause targetClause;
            if (incomingClause.getId() != null) {
                if (!seenIds.add(incomingClause.getId())) {
                    throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_CLAUSE);
                }

                targetClause = existingClauseById.remove(incomingClause.getId());
                if (targetClause == null) {
                    throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_CLAUSE);
                }
            } else {
                targetClause = new LegalClause();
                targetClause.setArticle(legalArticle);
            }

            targetClause.setClauseNumber(incomingClause.getClauseNumber());
            targetClause.setContent(incomingClause.getContent());
            targetClause.setEffectiveFrom(incomingClause.getEffectiveFrom());
            targetClause.setEffectiveTo(incomingClause.getEffectiveTo());
            clausesToUpsert.add(targetClause);
        }

        if (!existingClauseById.isEmpty()) {
            legalClauseRepository.deleteAll(existingClauseById.values());
        }

        clausesToUpsert.sort(Comparator.<LegalClause, Integer>comparing(
                clause -> parseClauseNumber(clause.getClauseNumber()),
                Comparator.nullsLast(Integer::compareTo)
        ).thenComparing(clause -> clause.getClauseNumber(), Comparator.nullsLast(String::compareToIgnoreCase)));

        for (int i = 0; i < clausesToUpsert.size(); i++) {
            clausesToUpsert.get(i).setOrderIndex(i + 1);
        }

        if (!clausesToUpsert.isEmpty()) {
            legalClauseRepository.saveAll(clausesToUpsert);
        }
    }

    @Override
    public void editListArticleBySection(EditListArticleBySectionRequest editListArticleBySectionRequest) {
        if (editListArticleBySectionRequest == null || editListArticleBySectionRequest.getSectionId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_SECTION);
        }

        LegalSection legalSection = legalSectionRepository
                .findById(editListArticleBySectionRequest.getSectionId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_SECTION));

        List<EditLegalArticleRequest> incomingArticles = editListArticleBySectionRequest.getEditArticleBySectionRequestList();
        if (incomingArticles == null) {
            incomingArticles = List.of();
        }

        List<LegalArticle> existingArticles = legalArticleRepository.findLegalArticlesBySection_Id(legalSection.getId());
        Map<Long, LegalArticle> existingArticleById = new HashMap<>();
        for (LegalArticle article : existingArticles) {
            existingArticleById.put(article.getId(), article);
        }

        List<LegalArticle> articlesToUpsert = new ArrayList<>();
        Set<Long> seenIds = new HashSet<>();
        Set<Integer> seenArticleNumbers = new HashSet<>();

        for (EditLegalArticleRequest incomingArticle : incomingArticles) {
//            validateArticlePayload(incomingArticle.getArticleNumber(), incomingArticle.getContent());

            if (!seenArticleNumbers.add(incomingArticle.getArticleNumber())) {
                throw new BusinessException(ErrorCode.DUPLICATE_LEGAL_ARTICLE_NUMBER);
            }

            LegalArticle targetArticle;
            if (incomingArticle.getId() != null) {
                if (!seenIds.add(incomingArticle.getId())) {
                    throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_ARTICLE);
                }

                targetArticle = existingArticleById.remove(incomingArticle.getId());
                if (targetArticle == null) {
                    throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_ARTICLE);
                }
            } else {
                targetArticle = new LegalArticle();
                targetArticle.setSection(legalSection);
            }

            targetArticle.setArticleNumber(incomingArticle.getArticleNumber());
            targetArticle.setTitle(incomingArticle.getTitle());
            targetArticle.setContent(incomingArticle.getContent());
            targetArticle.setEffectiveFrom(incomingArticle.getEffectiveFrom());
            targetArticle.setEffectiveTo(incomingArticle.getEffectiveTo());
            articlesToUpsert.add(targetArticle);
        }

        if (!existingArticleById.isEmpty()) {
            legalArticleRepository.deleteAll(existingArticleById.values());
        }

        articlesToUpsert.sort(Comparator.comparing(
                LegalArticle::getArticleNumber,
                Comparator.nullsLast(Integer::compareTo)
        ));
        for (int i = 0; i < articlesToUpsert.size(); i++) {
            articlesToUpsert.get(i).setOrderIndex(i + 1);
        }

        if (!articlesToUpsert.isEmpty()) {
            legalArticleRepository.saveAll(articlesToUpsert);
        }
    }

    @Override
    public void editListArticleByChapter(EditListArticleByChapterRequest editListArticleByChapterRequest) {
        if (editListArticleByChapterRequest == null || editListArticleByChapterRequest.getChapterId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_CHAPTER);
        }

        legalChapterRepository.findById(editListArticleByChapterRequest.getChapterId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_CHAPTER));

        List<LegalSection> sections = legalSectionRepository.findLegalSectionByChapter_Id(editListArticleByChapterRequest.getChapterId());
        Map<Long, LegalSection> availableSectionById = new HashMap<>();
        for (LegalSection section : sections) {
            availableSectionById.put(section.getId(), section);
        }

        List<LegalArticle> existingArticles = new ArrayList<>();
        for (LegalSection section : sections) {
            existingArticles.addAll(legalArticleRepository.findLegalArticlesBySection_Id(section.getId()));
        }

        List<EditArticleBySectionInListRequest> incomingArticles = editListArticleByChapterRequest.getEditArticleByChapterRequestList();
        editListArticleByParentScope(incomingArticles, existingArticles, availableSectionById);
    }

    @Override
    public void editListArticleByDocument(EditListArticleByDocumentRequest editListArticleByDocumentRequest) {
        if (editListArticleByDocumentRequest == null || editListArticleByDocumentRequest.getDocumentId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_DOCUMENT);
        }

        legalDocumentRepository.findById(editListArticleByDocumentRequest.getDocumentId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT));

        List<LegalChapter> chapters = legalChapterRepository.findByDocument_Id(editListArticleByDocumentRequest.getDocumentId());
        Map<Long, LegalSection> availableSectionById = new HashMap<>();
        List<LegalArticle> existingArticles = new ArrayList<>();

        for (LegalChapter chapter : chapters) {
            List<LegalSection> sections = legalSectionRepository.findLegalSectionByChapter_Id(chapter.getId());
            for (LegalSection section : sections) {
                availableSectionById.put(section.getId(), section);
                existingArticles.addAll(legalArticleRepository.findLegalArticlesBySection_Id(section.getId()));
            }
        }

        List<EditArticleBySectionInListRequest> incomingArticles = editListArticleByDocumentRequest.getEditArticleByDocumentRequestList();
        editListArticleByParentScope(incomingArticles, existingArticles, availableSectionById);
    }

    private void editListArticleByParentScope(
            List<EditArticleBySectionInListRequest> incomingArticles,
            List<LegalArticle> existingArticles,
            Map<Long, LegalSection> availableSectionById
    ) {
        if (incomingArticles == null) {
            incomingArticles = List.of();
        }

        Map<Long, LegalArticle> existingArticleById = new HashMap<>();
        for (LegalArticle article : existingArticles) {
            existingArticleById.put(article.getId(), article);
        }

        List<LegalArticle> articlesToUpsert = new ArrayList<>();
        Set<Long> seenIds = new HashSet<>();
        Set<String> seenArticleNumbersBySection = new HashSet<>();

        for (EditArticleBySectionInListRequest incomingArticle : incomingArticles) {
//            validateArticlePayload(incomingArticle.getArticleNumber(), incomingArticle.getContent());

            LegalArticle targetArticle;
            if (incomingArticle.getId() != null) {
                if (!seenIds.add(incomingArticle.getId())) {
                    throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_ARTICLE);
                }

                targetArticle = existingArticleById.remove(incomingArticle.getId());
                if (targetArticle == null) {
                    throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_ARTICLE);
                }
            } else {
                targetArticle = new LegalArticle();
            }

            Long targetSectionId = incomingArticle.getSectionId();
            if (targetSectionId == null && targetArticle.getSection() != null) {
                targetSectionId = targetArticle.getSection().getId();
            }
            if (targetSectionId == null) {
                throw new BusinessException(ErrorCode.EMPTY_LEGAL_SECTION);
            }

            LegalSection targetSection = availableSectionById.get(targetSectionId);
            if (targetSection == null) {
                throw new BusinessException(ErrorCode.NOT_FOUND_LEGAL_SECTION);
            }

            String duplicateCheckKey = targetSectionId + ":" + incomingArticle.getArticleNumber();
            if (!seenArticleNumbersBySection.add(duplicateCheckKey)) {
                throw new BusinessException(ErrorCode.DUPLICATE_LEGAL_ARTICLE_NUMBER);
            }

            targetArticle.setSection(targetSection);
            targetArticle.setArticleNumber(incomingArticle.getArticleNumber());
            targetArticle.setTitle(incomingArticle.getTitle());
            targetArticle.setContent(incomingArticle.getContent());
            targetArticle.setEffectiveFrom(incomingArticle.getEffectiveFrom());
            targetArticle.setEffectiveTo(incomingArticle.getEffectiveTo());
            articlesToUpsert.add(targetArticle);
        }

        if (!existingArticleById.isEmpty()) {
            legalArticleRepository.deleteAll(existingArticleById.values());
        }

        articlesToUpsert.sort(
                Comparator.comparing((LegalArticle article) -> article.getSection().getId())
                        .thenComparing(
                                LegalArticle::getArticleNumber,
                                Comparator.nullsLast(Integer::compareTo)
                        )
        );

        Map<Long, Integer> orderIndexBySectionId = new HashMap<>();
        for (LegalArticle article : articlesToUpsert) {
            Long sectionId = article.getSection().getId();
            int nextOrderIndex = orderIndexBySectionId.getOrDefault(sectionId, 0) + 1;
            article.setOrderIndex(nextOrderIndex);
            orderIndexBySectionId.put(sectionId, nextOrderIndex);
        }

        if (!articlesToUpsert.isEmpty()) {
            legalArticleRepository.saveAll(articlesToUpsert);
        }
    }

    private void validateArticlePayload(Integer articleNumber, String content) {
        if (articleNumber == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_ARTICLE);
        }

        if (content == null || content.isBlank()) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_ARTICLE);
        }
    }

    private Integer parseClauseNumber(String clauseNumber) {
        if (clauseNumber == null || clauseNumber.isBlank()) {
            return null;
        }

        StringBuilder numericPart = new StringBuilder();
        for (int i = 0; i < clauseNumber.length(); i++) {
            char current = clauseNumber.charAt(i);
            if (Character.isDigit(current)) {
                numericPart.append(current);
            } else if (!numericPart.isEmpty()) {
                break;
            }
        }

        if (numericPart.isEmpty()) {
            return null;
        }

        try {
            return Integer.parseInt(numericPart.toString());
        } catch (NumberFormatException ex) {
            return null;
        }

    }

    private String normalizeClauseNumber(String clauseNumber) {
        if (clauseNumber == null) {
            return null;
        }

        String normalized = clauseNumber.trim();
        if (normalized.isEmpty()) {
            return null;
        }

        return normalized.toLowerCase(Locale.ROOT);
    }
}
