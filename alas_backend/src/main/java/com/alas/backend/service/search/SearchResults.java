package com.alas.backend.service.search;

import com.alas.backend.model.LegalArticle;
import com.alas.backend.model.LegalClause;
import com.alas.backend.model.LegalScenario;
import com.alas.backend.model.Precedent;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Builder
@Data
public class SearchResults {
    private List<LegalArticle> articles;
    private List<LegalClause> clauses;
    private List<LegalScenario> scenarios;
    private List<Precedent> precedents;
    private List<HierarchyEnrichedArticle> enrichedArticles;

    private long searchTimeMs;

    public boolean isEmpty() {
        return (articles == null || articles.isEmpty())
                && (clauses == null || clauses.isEmpty())
                && (scenarios == null || scenarios.isEmpty())
                && (precedents == null || precedents.isEmpty())
                && (enrichedArticles == null || enrichedArticles.isEmpty());
    }
}