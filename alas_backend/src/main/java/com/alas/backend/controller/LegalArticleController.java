package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.articleRequest.ArticleByDocumentRequest;
import com.alas.backend.dto.request.articleRequest.ArticleBySectionRequest;
import com.alas.backend.dto.request.articleRequest.EditLegalArticleRequest;
import com.alas.backend.dto.request.articleRequest.EditListArticleByChapterRequest;
import com.alas.backend.dto.request.articleRequest.EditListArticleByDocumentRequest;
import com.alas.backend.dto.request.articleRequest.EditListArticleBySectionRequest;
import com.alas.backend.dto.request.articleRequest.EditListClauseByArticleRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.articleResponse.ArticleBySectionOrDocumentResponse;
import com.alas.backend.service.core.LegalArticleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/alas/legalArticles")
public class LegalArticleController {
    private  final LegalArticleService legalArticleService;

    @PostMapping("/getAllArticlesBySection")
    public ApiResponse<List<ArticleBySectionOrDocumentResponse>> getAllArticlesBySection (@Valid @RequestBody ArticleBySectionRequest articleBySectionRequest){
        return ApiResponse.success(MessageCode.GET_ALL_ARTICLES_BY_SECTION_SUCCESS.getMessage(), legalArticleService.getAllArticlesBySection(articleBySectionRequest));
    }

    @PostMapping("/getAllArticlesByDocument")
    public ApiResponse<List<ArticleBySectionOrDocumentResponse>> getAllArticlesByDocument (@Valid @RequestBody ArticleByDocumentRequest articleByDocumentRequest){
        return ApiResponse.success(MessageCode.GET_ALL_ARTICLES_BY_DOCUMENT_SUCCESS.getMessage(), legalArticleService.getAllArticlesByDocument(articleByDocumentRequest));
    }

    @PostMapping("/edit")
    public ApiResponse<ArticleBySectionOrDocumentResponse> editLegalArticle(@Valid @RequestBody EditLegalArticleRequest editLegalArticleRequest) {
        return ApiResponse.success(MessageCode.EDIT_LEGAL_ARTICLE_SUCCESS.getMessage(), legalArticleService.editLegalArticle(editLegalArticleRequest));
    }

    @PostMapping("/editListClause")
    public ApiResponse<Void> editListClauseByArticle(@Valid @RequestBody EditListClauseByArticleRequest editLegalArticleRequest) {
        legalArticleService.editListClauseByArticle(editLegalArticleRequest);
        return ApiResponse.success(MessageCode.EDIT_LIST_CLAUSE_BY_ARTICLE_SUCCESS.getMessage(), null);
    }

    @PostMapping({"/editListBySection"})
    public ApiResponse<Void> editListArticleBySection(@Valid @RequestBody EditListArticleBySectionRequest editListArticleBySectionRequest) {
        legalArticleService.editListArticleBySection(editListArticleBySectionRequest);
        return ApiResponse.success(MessageCode.EDIT_LIST_ARTICLE_BY_SECTION_SUCCESS.getMessage(), null);
    }

    @PostMapping({"/editListByChapter"})
    public ApiResponse<Void> editListArticleByChapter(@Valid @RequestBody EditListArticleByChapterRequest editListArticleByChapterRequest) {
        legalArticleService.editListArticleByChapter(editListArticleByChapterRequest);
        return ApiResponse.success(MessageCode.EDIT_LIST_ARTICLE_BY_CHAPTER_SUCCESS.getMessage(), null);
    }

    @PostMapping({"/editListByDocument"})
    public ApiResponse<Void> editListArticleByDocument(@Valid @RequestBody EditListArticleByDocumentRequest editListArticleByDocumentRequest) {
        legalArticleService.editListArticleByDocument(editListArticleByDocumentRequest);
        return ApiResponse.success(MessageCode.EDIT_LIST_ARTICLE_BY_DOCUMENT_SUCCESS.getMessage(), null);
    }
    
}
