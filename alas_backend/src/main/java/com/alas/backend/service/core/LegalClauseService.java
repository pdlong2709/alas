package com.alas.backend.service.core;

import com.alas.backend.dto.request.clauseRequest.ClauseByArticleRequest;
import com.alas.backend.dto.request.clauseRequest.EditLegalClauseRequest;
import com.alas.backend.dto.response.clauseResponse.ClauseByArticleResponse;

import java.util.List;

public interface LegalClauseService {
    List<ClauseByArticleResponse> getAllClausesByArticle(ClauseByArticleRequest clauseByArticleRequest);

    ClauseByArticleResponse editLegalClause(EditLegalClauseRequest editLegalClauseRequest);

}
