package com.alas.backend.service.search;

import com.alas.backend.common.enums.ReferenceRelationType;
import com.alas.backend.model.LegalArticle;
import com.alas.backend.model.LegalClause;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
public class HierarchyEnrichedArticle {

    private LegalArticle primaryArticle;
    private List<LegalClause> primaryClauses;
    private String primaryDocumentTitle;
    private String primaryDocumentCode;
    private List<RelatedArticleContext> relatedContexts;

    @Data
    @Builder
    public static class RelatedArticleContext {
        private LegalArticle article;
        private List<LegalClause> selectedClauses;
        private List<LegalClause> selectedPoints;
        private List<LegalArticle> siblingArticles;
        private String documentTitle;
        private String documentCode;
        private String documentType;
        private ReferenceRelationType relationshipType;
        private String relationshipLabel;
        private LocalDate effectiveDate;
        private String note;
    }
}