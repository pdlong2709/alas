package com.alas.backend.mapper;

import com.alas.backend.dto.response.clauseResponse.ClauseByArticleResponse;
import com.alas.backend.model.LegalClause;

import java.util.List;

public class LegalClauseMapper {
    public static ClauseByArticleResponse toClauseByArticleResponse(LegalClause clause) {
        ClauseByArticleResponse clauseByArticleResponse = new ClauseByArticleResponse();
        clauseByArticleResponse.setId(clause.getId());
        clauseByArticleResponse.setClauseNumber(clause.getClauseNumber());
        clauseByArticleResponse.setContent(clause.getContent());
        clauseByArticleResponse.setOrderIndex(clause.getOrderIndex());
        clauseByArticleResponse.setEffectiveFrom(clause.getEffectiveFrom());
        clauseByArticleResponse.setEffectiveTo(clause.getEffectiveTo());
        return clauseByArticleResponse;
    }

    public static List<ClauseByArticleResponse> toClauseByArticleResponseList(List<LegalClause> clause) {
        return clause.stream()
                .map(LegalClauseMapper::toClauseByArticleResponse)
                .toList();
    }
}
