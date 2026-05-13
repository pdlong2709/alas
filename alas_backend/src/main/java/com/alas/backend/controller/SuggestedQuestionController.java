package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.suggestedQuestionRequest.GetSuggestedQuestionByIdRequest;
import com.alas.backend.dto.request.suggestedQuestionRequest.GetSuggestedQuestionListRequest;
import com.alas.backend.dto.request.suggestedQuestionRequest.SearchSuggestedQuestionRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.suggestedQuestionResponse.SuggestedQuestionResponse;
import com.alas.backend.service.core.SuggestedQuestionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/alas/suggestedQuestions")
@RequiredArgsConstructor
public class SuggestedQuestionController {

    private final SuggestedQuestionService suggestedQuestionService;

    @PostMapping("/getAll")
    public ApiResponse<List<SuggestedQuestionResponse>> getAll(@RequestBody(required = false) GetSuggestedQuestionListRequest request) {
        Long categoryId = request == null ? null : request.getCategoryId();
        return ApiResponse.success(MessageCode.GET_ALL_SUGGESTED_QUESTION_SUCCESS.getMessage(), suggestedQuestionService.getAll(categoryId));
    }

    @PostMapping("/search")
    public ApiResponse<List<SuggestedQuestionResponse>> search(@Valid @RequestBody SearchSuggestedQuestionRequest request) {
        return ApiResponse.success(
                MessageCode.SEARCH_SUGGESTED_QUESTION_SUCCESS.getMessage(),
                suggestedQuestionService.search(request.getKeyword(), request.getLimit())
        );
    }

    @PostMapping("/detail")
    public ApiResponse<SuggestedQuestionResponse> getById(@Valid @RequestBody GetSuggestedQuestionByIdRequest request) {
        return ApiResponse.success(MessageCode.GET_DETAIL_SUGGESTED_QUESTION_SUCCESS.getMessage(), suggestedQuestionService.getById(request.getId()));
    }
}

