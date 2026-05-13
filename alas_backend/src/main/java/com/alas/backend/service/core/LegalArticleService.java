package com.alas.backend.service.core;

import com.alas.backend.dto.request.articleRequest.ArticleByDocumentRequest;
import com.alas.backend.dto.request.articleRequest.ArticleBySectionRequest;
import com.alas.backend.dto.request.articleRequest.EditLegalArticleRequest;
import com.alas.backend.dto.request.articleRequest.EditListArticleByChapterRequest;
import com.alas.backend.dto.request.articleRequest.EditListArticleByDocumentRequest;
import com.alas.backend.dto.request.articleRequest.EditListArticleBySectionRequest;
import com.alas.backend.dto.request.articleRequest.EditListClauseByArticleRequest;
import com.alas.backend.dto.response.articleResponse.ArticleBySectionOrDocumentResponse;

import java.util.List;

public interface LegalArticleService {
    List<ArticleBySectionOrDocumentResponse> getAllArticlesBySection(ArticleBySectionRequest articleBySectionRequest);

    List<ArticleBySectionOrDocumentResponse> getAllArticlesByDocument(ArticleByDocumentRequest articleByDocumentRequest);

    ArticleBySectionOrDocumentResponse editLegalArticle(EditLegalArticleRequest editLegalArticleRequest);

    void editListClauseByArticle(EditListClauseByArticleRequest  editListClauseByArticleRequest);

    void editListArticleBySection(EditListArticleBySectionRequest editListArticleBySectionRequest);

    void editListArticleByChapter(EditListArticleByChapterRequest editListArticleByChapterRequest);

    void editListArticleByDocument(EditListArticleByDocumentRequest editListArticleByDocumentRequest);
}
