package com.alas.backend.mapper;

import com.alas.backend.dto.response.articleResponse.ArticleBySectionOrDocumentResponse;
import com.alas.backend.model.LegalArticle;

import java.util.List;

public class LegalArticleMapper {
    public static ArticleBySectionOrDocumentResponse toArticleBySectionResponse (LegalArticle article) {
        ArticleBySectionOrDocumentResponse articleBySectionResponse = new ArticleBySectionOrDocumentResponse();
        articleBySectionResponse.setId(article.getId());
        articleBySectionResponse.setArticleNumber(article.getArticleNumber());
        articleBySectionResponse.setTitle(article.getTitle());
        articleBySectionResponse.setContent(article.getContent());
        articleBySectionResponse.setOrderIndex(article.getOrderIndex());
        articleBySectionResponse.setEffectiveFrom(article.getEffectiveFrom());
        articleBySectionResponse.setEffectiveTo(article.getEffectiveTo());
        return articleBySectionResponse;
    }

    public static List<ArticleBySectionOrDocumentResponse> toArticleBySectionResponseList (List<LegalArticle> articles) {
        return articles.stream()
                .map(LegalArticleMapper::toArticleBySectionResponse)
                .toList();
    }
}
