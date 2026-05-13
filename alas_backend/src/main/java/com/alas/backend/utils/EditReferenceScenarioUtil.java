package com.alas.backend.utils;

import com.alas.backend.common.enums.ScenarioReferenceType;
import com.alas.backend.dto.request.legalCaseRequest.ScenarioLegalReferenceRequest;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.model.*;
import com.alas.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class EditReferenceScenarioUtil {
    private final LegalDocumentRepository legalDocumentRepository;
    private final LegalArticleRepository legalArticleRepository;
    private final LegalClauseRepository legalClauseRepository;

    public String buildKeyFromEntity(ScenarioLegalReference ref) {
        StringBuilder sb = new StringBuilder();

        if (ref.getDocument() != null) {
            sb.append(ref.getDocument().getId());
        }

        if (ref.getChapter() != null) {
            sb.append("-").append(ref.getChapter().getId());
        }

        if (ref.getSection() != null) {
            sb.append("-").append(ref.getSection().getId());
        }

        if (ref.getArticle() != null) {
            sb.append("-").append(ref.getArticle().getId());
        }

        if (ref.getClause() != null) {
            sb.append("-").append(ref.getClause().getId());
        }

        return sb.toString();
    }

    public String buildKeyFromRequest(ScenarioLegalReferenceRequest req) {

        String documentId = req.getDocumentId() != null ?
                String.valueOf(req.getDocumentId()) : "null";

        String articleId = req.getArticleId() != null ?
                String.valueOf(req.getArticleId()) : "null";

        String clauseId = req.getClauseId() != null ?
                String.valueOf(req.getClauseId()) : "null";

        return documentId + "-" + articleId + "-" + clauseId;
    }

    public ScenarioLegalReference buildScenarioLegalReference(
            ScenarioLegalReferenceRequest request,
            LegalScenario scenario
    ) {
        if (request.getReferenceType() == null) {
            throw new BusinessException(ErrorCode.EMPTY_REFERENCE_TYPE);
        }

        if (request.getDocumentId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_DOCUMENT);
        }

        LegalDocument document = legalDocumentRepository
                .findById(request.getDocumentId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_DOCUMENT));

        ScenarioLegalReference entity = new ScenarioLegalReference();
        entity.setScenario(scenario);
        entity.setDocument(document);
        entity.setReferenceType(request.getReferenceType());

        StringBuilder displayText = new StringBuilder();

        LegalArticle article = null;
        LegalClause clause = null;
        LegalSection section = null;
        LegalChapter chapter = null;

        switch (request.getReferenceType()) {
            case ARTICLE:
                if (request.getArticleId() == null) {
                    throw new BusinessException(ErrorCode.EMPTY_LEGAL_ARTICLE);
                }
                article = legalArticleRepository.findById(request.getArticleId())
                        .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_ARTICLE));
                if (request.getClauseId() != null) {
                    throw new BusinessException(ErrorCode.MUST_EMPTY_CLAUSE);
                }
                displayText.append("Điều ")
                        .append(article.getArticleNumber())
                        .append(" ");
                break;
            case CLAUSE:
                if (request.getArticleId() == null) {
                    throw new BusinessException(ErrorCode.EMPTY_LEGAL_ARTICLE);
                }
                if (request.getClauseId() == null) {
                    throw new BusinessException(ErrorCode.EMPTY_LEGAL_CLAUSE);
                }
                article = legalArticleRepository.findById(request.getArticleId())
                        .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_LEGAL_ARTICLE));
                clause = legalClauseRepository.findById(request.getClauseId())
                        .orElseGet(null);
                displayText.append("Khoản ")
                        .append(clause.getClauseNumber())
                        .append(" Điều ")
                        .append(article.getArticleNumber())
                        .append(" ");
                break;
            default:
                throw new BusinessException(ErrorCode.INVALID_REFERENCE_TYPE);
        }

        if (article != null) {
            section = article.getSection();
            if (section != null) {
                chapter = section.getChapter();
            }
        }

        entity.setArticle(article);
        entity.setClause(clause);
        entity.setSection(section);
        entity.setChapter(chapter);

        if (section != null && section.getSectionNumber() != null) {
            displayText.append("Mục ")
                    .append(section.getSectionNumber())
                    .append(" ");
        }

        if (chapter != null && chapter.getChapterNumber() != null) {
            displayText.append("Chương ")
                    .append(chapter.getChapterNumber())
                    .append(" ");
        }

        displayText.append(document.getTitle());

        entity.setDisplayText(displayText.toString().trim());

        return entity;
    }

    public String buildDisplayText(ScenarioLegalReference ref) {
        StringBuilder sb = new StringBuilder();

        if (ref.getReferenceType() == ScenarioReferenceType.CLAUSE && ref.getClause() != null) {
            sb.append("Khoản ")
                    .append(ref.getClause().getClauseNumber())
                    .append(" ");
        }

        if (ref.getArticle() != null) {
            sb.append("Điều ")
                    .append(ref.getArticle().getArticleNumber())
                    .append(" ");
        }

        if (ref.getSection() != null && ref.getSection().getSectionNumber() != null) {
            sb.append("Mục ")
                    .append(ref.getSection().getSectionNumber())
                    .append(" ");
        }

        if (ref.getChapter() != null && ref.getChapter().getChapterNumber() != null) {
            sb.append("Chương ")
                    .append(ref.getChapter().getChapterNumber())
                    .append(" ");
        }

        if (ref.getDocument() != null) {
            sb.append(ref.getDocument().getTitle());
        }

        return sb.toString().trim();
    }
}
