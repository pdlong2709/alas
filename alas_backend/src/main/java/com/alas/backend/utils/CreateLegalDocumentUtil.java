package com.alas.backend.utils;

import com.alas.backend.common.enums.DocumentStatus;
import com.alas.backend.dto.request.lawRequest.CreateDocumentRequest;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.model.*;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static com.alas.backend.utils.Validator.isBlank;

@Component
public class CreateLegalDocumentUtil {
    public void validateCreateDocumentRequest(CreateDocumentRequest request) {
        if (isBlank(request.getDocumentCode())) {
            throw new BusinessException(ErrorCode.DOCUMENT_CODE_REQUIRED);
        }

        if (request.getDocumentType() == null) {
            throw new BusinessException(ErrorCode.DOCUMENT_TYPE_REQUIRED);
        }

        if (isBlank(request.getTitle())) {
            throw new BusinessException(ErrorCode.TITLE_REQUIRED);
        }

        if (isBlank(request.getIssuingBody())) {
            throw new BusinessException(ErrorCode.ISSUING_BODY_REQUIRED);
        }

        if (request.getIssueDate() == null) {
            throw new BusinessException(ErrorCode.ISSUE_DATE_REQUIRED);
        }

        if (request.getEffectiveDate() == null) {
            throw new BusinessException(ErrorCode.EFFECTIVE_DATE_REQUIRED);
        }
    }

    public void normalizeRequest(CreateDocumentRequest request) {

        if (request.getExpireDate() == null) {
            request.setExpireDate(LocalDate.of(9999, 12, 31));
        }
    }

    public void validateDateLogic(CreateDocumentRequest request) {

        if (request.getIssueDate().isAfter(LocalDate.now())) {
            throw new BusinessException(ErrorCode.INVALID_ISSUE_DATE_FUTURE);
        }

        if (request.getEffectiveDate().isBefore(request.getIssueDate())) {
            throw new BusinessException(ErrorCode.INVALID_EFFECTIVE_DATE);
        }

        if (request.getExpireDate().isBefore(request.getEffectiveDate())) {
            throw new BusinessException(ErrorCode.INVALID_EXPIRE_DATE);
        }
    }

    public void validateLegalStructure(CreateDocumentRequest request) {

        boolean hasChapters = request.getChapters() != null && !request.getChapters().isEmpty();
        boolean hasRootArticles = request.getArticles() != null && !request.getArticles().isEmpty();

        // Không có chapter thì bắt buộc phải có articles ở root
        if (!hasChapters) {
            if (!hasRootArticles) {
                throw new BusinessException(ErrorCode.EMPTY_LEGAL_ARTICLE);
            }
            validateArticles(request.getArticles());
            return;
        }

        // Có chapter thì validate như cũ
        boolean hasAtLeastOneArticle = false;

        for (CreateDocumentRequest.ChapterRequest chapter : request.getChapters()) {

            if (chapter.getChapterNumber() == null || chapter.getChapterNumber() <= 0) {
                throw new BusinessException(ErrorCode.INVALID_CHAPTER_NUMBER);
            }
//            if (isBlank(chapter.getTitle())) {
//                throw new BusinessException(ErrorCode.EMPTY_LEGAL_CHAPTER);
//            }

            if (chapter.getSections() == null || chapter.getSections().isEmpty()) {
                continue;
            }

            for (CreateDocumentRequest.SectionRequest section : chapter.getSections()) {
                if (section.getArticles() == null || section.getArticles().isEmpty()) {
                    continue;
                }

                hasAtLeastOneArticle = true;
                validateArticles(section.getArticles());
            }
        }

        if (!hasAtLeastOneArticle) {
            throw new BusinessException(ErrorCode.EMPTY_LEGAL_ARTICLE);
        }
    }

    private void validateArticles(List<CreateDocumentRequest.ArticleRequest> articles) {
        for (CreateDocumentRequest.ArticleRequest article : articles) {
            if (article.getArticleNumber() == null || article.getArticleNumber() <= 0) {
                throw new BusinessException(ErrorCode.INVALID_ARTICLE_NUMBER);
            }
            if (isBlank(article.getTitle())) {
                throw new BusinessException(ErrorCode.EMPTY_LEGAL_ARTICLE);
            }
            if (article.getClauses() != null) {
                for (CreateDocumentRequest.ClauseRequest clause : article.getClauses()) {
                    if (isBlank(clause.getClauseNumber())) {
                        throw new BusinessException(ErrorCode.EMPTY_LEGAL_CLAUSE);
                    }
                }
            }
        }
    }

    public LegalChapter createChapter(LegalDocument document, CreateDocumentRequest.ChapterRequest chapterReq) {
        LegalChapter chapter = new LegalChapter();
        chapter.setDocument(document);
        boolean isPhantomChapter = chapterReq.getChapterNumber() == null
                && isBlank(chapterReq.getTitle());
        chapter.setChapterNumber(isPhantomChapter ? null : chapterReq.getChapterNumber());
        chapter.setTitle(isPhantomChapter ? null : (chapterReq.getTitle() != null ? chapterReq.getTitle() : ""));
        chapter.setSummary(isPhantomChapter ? null : (chapterReq.getSummary() != null ? chapterReq.getSummary() : ""));
        chapter.setOrderIndex(isPhantomChapter ? 0 : (chapterReq.getOrderIndex() != null ? chapterReq.getOrderIndex() : chapterReq.getChapterNumber()));
        chapter.setEffectiveFrom(chapterReq.getEffectiveFrom() != null ? chapterReq.getEffectiveFrom() : document.getEffectiveDate());
        chapter.setEffectiveTo(chapterReq.getEffectiveTo() != null ? chapterReq.getEffectiveTo() : LocalDate.of(9999, 12, 31));
        return chapter;
    }

    public LegalSection createSection(LegalChapter chapter, CreateDocumentRequest.SectionRequest sectionReq) {
        LegalSection section = new LegalSection();
        section.setChapter(chapter);
        boolean isPhantomSection = sectionReq.getSectionNumber() == null
                && isBlank(sectionReq.getTitle());
        section.setSectionNumber(isPhantomSection ? null : sectionReq.getSectionNumber());
        section.setTitle(isPhantomSection ? null : (sectionReq.getTitle() != null ? sectionReq.getTitle() : ""));
        section.setOrderIndex(isPhantomSection ? 0 : (sectionReq.getOrderIndex() != null ? sectionReq.getOrderIndex() : sectionReq.getSectionNumber()));
        section.setEffectiveFrom(sectionReq.getEffectiveFrom() != null ? sectionReq.getEffectiveFrom() : chapter.getEffectiveFrom());
        section.setEffectiveTo(sectionReq.getEffectiveTo() != null ? sectionReq.getEffectiveTo() : chapter.getEffectiveTo());
        return section;
    }

    public LegalArticle createArticle(LegalSection section, CreateDocumentRequest.ArticleRequest articleReq) {
        LegalArticle article = new LegalArticle();
        article.setSection(section);
        article.setArticleNumber(articleReq.getArticleNumber());
        article.setTitle(articleReq.getTitle() != null ? articleReq.getTitle() : "");
        article.setContent(articleReq.getContent() != null ? articleReq.getContent() : "");
        article.setOrderIndex(articleReq.getOrderIndex() != null ? articleReq.getOrderIndex() : articleReq.getArticleNumber());
        article.setEffectiveFrom(articleReq.getEffectiveFrom() != null ? articleReq.getEffectiveFrom() : section.getEffectiveFrom());
        article.setEffectiveTo(articleReq.getEffectiveTo() != null ? articleReq.getEffectiveTo() : section.getEffectiveTo());
        return article;
    }

    public LegalClause createClause(LegalArticle article, CreateDocumentRequest.ClauseRequest clauseReq) {
        LegalClause clause = new LegalClause();
        clause.setArticle(article);
        clause.setClauseNumber(clauseReq.getClauseNumber());
        clause.setContent(clauseReq.getContent() != null ? clauseReq.getContent() : "");
        clause.setOrderIndex(clauseReq.getOrderIndex() != null ? clauseReq.getOrderIndex() : 0);
        clause.setEffectiveFrom(clauseReq.getEffectiveFrom() != null ? clauseReq.getEffectiveFrom() : article.getEffectiveFrom());
        clause.setEffectiveTo(clauseReq.getEffectiveTo() != null ? clauseReq.getEffectiveTo() : article.getEffectiveTo());
        return clause;
    }

    public CreateDocumentRequest.ChapterRequest convertChapter(Map<String, Object> chapterMap) {
        CreateDocumentRequest.ChapterRequest chapterReq = new CreateDocumentRequest.ChapterRequest();
        chapterReq.setChapterNumber((Integer) chapterMap.get("chapterNumber"));
        chapterReq.setTitle((String) chapterMap.get("title"));
        chapterReq.setSummary((String) chapterMap.get("summary"));
        chapterReq.setOrderIndex((Integer) chapterMap.get("orderIndex"));

        if (chapterMap.get("effectiveFrom") != null) {
            chapterReq.setEffectiveFrom(LocalDate.parse((String) chapterMap.get("effectiveFrom")));
        }
        if (chapterMap.get("effectiveTo") != null) {
            chapterReq.setEffectiveTo(LocalDate.parse((String) chapterMap.get("effectiveTo")));
        }

        List<Map<String, Object>> sections = (List<Map<String, Object>>) chapterMap.get("sections");
        if (sections != null) {
            List<CreateDocumentRequest.SectionRequest> sectionRequests = sections.stream().map(this::convertSection).toList();
            chapterReq.setSections(sectionRequests);
        }

        return chapterReq;
    }

    public CreateDocumentRequest.SectionRequest convertSection(Map<String, Object> sectionMap) {
        CreateDocumentRequest.SectionRequest sectionReq = new CreateDocumentRequest.SectionRequest();
        sectionReq.setSectionNumber((Integer) sectionMap.get("sectionNumber"));
        sectionReq.setTitle((String) sectionMap.get("title"));
        sectionReq.setOrderIndex((Integer) sectionMap.get("orderIndex"));

        if (sectionMap.get("effectiveFrom") != null) {
            sectionReq.setEffectiveFrom(LocalDate.parse((String) sectionMap.get("effectiveFrom")));
        }
        if (sectionMap.get("effectiveTo") != null) {
            sectionReq.setEffectiveTo(LocalDate.parse((String) sectionMap.get("effectiveTo")));
        }

        List<Map<String, Object>> articles = (List<Map<String, Object>>) sectionMap.get("articles");
        if (articles != null) {
            List<CreateDocumentRequest.ArticleRequest> articleRequests = articles.stream().map(this::convertArticle).toList();
            sectionReq.setArticles(articleRequests);
        }

        return sectionReq;
    }

    public CreateDocumentRequest.ArticleRequest convertArticle(Map<String, Object> articleMap) {
        CreateDocumentRequest.ArticleRequest articleReq = new CreateDocumentRequest.ArticleRequest();
        articleReq.setArticleNumber((Integer) articleMap.get("articleNumber"));
        articleReq.setTitle((String) articleMap.get("title"));
        articleReq.setContent((String) articleMap.get("content"));
        articleReq.setOrderIndex((Integer) articleMap.get("orderIndex"));

        if (articleMap.get("effectiveFrom") != null) {
            articleReq.setEffectiveFrom(LocalDate.parse((String) articleMap.get("effectiveFrom")));
        }
        if (articleMap.get("effectiveTo") != null) {
            articleReq.setEffectiveTo(LocalDate.parse((String) articleMap.get("effectiveTo")));
        }

        List<Map<String, Object>> clauses = (List<Map<String, Object>>) articleMap.get("clauses");
        if (clauses != null) {
            List<CreateDocumentRequest.ClauseRequest> clauseRequests = clauses.stream().map(this::convertClause).toList();
            articleReq.setClauses(clauseRequests);
        }

        return articleReq;
    }

    public CreateDocumentRequest.ClauseRequest convertClause(Map<String, Object> clauseMap) {
        CreateDocumentRequest.ClauseRequest clauseReq = new CreateDocumentRequest.ClauseRequest();
        clauseReq.setClauseNumber((String) clauseMap.get("clauseNumber"));
        clauseReq.setContent((String) clauseMap.get("content"));
        clauseReq.setOrderIndex((Integer) clauseMap.get("orderIndex"));

        if (clauseMap.get("effectiveFrom") != null) {
            clauseReq.setEffectiveFrom(LocalDate.parse((String) clauseMap.get("effectiveFrom")));
        }
        if (clauseMap.get("effectiveTo") != null) {
            clauseReq.setEffectiveTo(LocalDate.parse((String) clauseMap.get("effectiveTo")));
        }

        return clauseReq;
    }
}
