package com.alas.backend.service.search;

import com.alas.backend.model.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class RagContextBuilder {

    public RagContext buildContext(List<LegalArticle> articles,
                                   List<LegalClause> clauses,
                                   List<LegalScenario> scenarios,
                                   List<Precedent> precedents) {

        return RagContext.builder()
                .articles(articles != null ? articles : List.of())
                .clauses(clauses != null ? clauses : List.of())
                .scenarios(scenarios != null ? scenarios : List.of())
                .precedents(precedents != null ? precedents : List.of())
                .build();
    }
}