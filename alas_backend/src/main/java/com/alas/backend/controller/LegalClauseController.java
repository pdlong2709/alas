package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.clauseRequest.ClauseByArticleRequest;
import com.alas.backend.dto.request.clauseRequest.EditLegalClauseRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.clauseResponse.ClauseByArticleResponse;
import com.alas.backend.service.core.LegalClauseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/alas/legalClauses")
public class LegalClauseController {
    private final LegalClauseService legalClauseService;

    @PostMapping("/getAllClausesByArticle")
    public ApiResponse<List<ClauseByArticleResponse>> getAllClausesByArticle (@Valid @RequestBody ClauseByArticleRequest clauseByArticleRequest) {
        return ApiResponse.success(MessageCode.GET_ALL_CLAUSES_BY_ARTICLE_SUCCESS.getMessage(), legalClauseService.getAllClausesByArticle(clauseByArticleRequest));
    }

    @PostMapping("/edit")
    public ApiResponse<ClauseByArticleResponse> editLegalClause(@Valid @RequestBody EditLegalClauseRequest editLegalClauseRequest) {
        return ApiResponse.success(MessageCode.EDIT_LEGAL_CLAUSE_SUCCESS.getMessage(), legalClauseService.editLegalClause(editLegalClauseRequest));
    }


}
