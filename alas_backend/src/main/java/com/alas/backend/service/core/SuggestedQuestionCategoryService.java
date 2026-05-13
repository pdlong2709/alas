package com.alas.backend.service.core;

import com.alas.backend.dto.request.suggestedQuestionCategoryRequest.CreateSuggestedQuestionCategoryRequest;
import com.alas.backend.dto.request.suggestedQuestionCategoryRequest.UpdateSuggestedQuestionCategoryRequest;
import com.alas.backend.dto.response.suggestedQuestionCategoryResponse.SuggestedQuestionCategoryResponse;

import java.util.List;

public interface SuggestedQuestionCategoryService {
    SuggestedQuestionCategoryResponse create(CreateSuggestedQuestionCategoryRequest request);

    List<SuggestedQuestionCategoryResponse> getAll();

    SuggestedQuestionCategoryResponse getById(Long id);

    SuggestedQuestionCategoryResponse update(Long id, UpdateSuggestedQuestionCategoryRequest request);

    void delete(Long id);
}

