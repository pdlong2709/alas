package com.alas.backend.service.search;

import com.alas.backend.model.*;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Builder
@Data
public class RagContext {
    private List<LegalArticle> articles;
    private List<LegalClause> clauses;
    private List<LegalScenario> scenarios;
    private List<Precedent> precedents;
}