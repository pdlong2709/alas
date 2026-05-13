package com.alas.backend.service.core;

import com.alas.backend.dto.request.suggestedQuestionRequest.CreateSuggestedQuestionRequest;
import com.alas.backend.dto.request.suggestedQuestionRequest.UpdateSuggestedQuestionRequest;
import com.alas.backend.dto.response.suggestedQuestionResponse.SuggestedQuestionResponse;

import java.util.List;

public interface SuggestedQuestionService {
    SuggestedQuestionResponse create(CreateSuggestedQuestionRequest request, Long adminId);

    List<SuggestedQuestionResponse> getAll(Long categoryId);

    List<SuggestedQuestionResponse> search(String keyword, Integer limit);

    SuggestedQuestionResponse getById(Long id);

    SuggestedQuestionResponse update(Long id, UpdateSuggestedQuestionRequest request);

    void delete(Long id);
}

