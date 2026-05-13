package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.suggestedQuestionCategoryRequest.GetSuggestedQuestionCategoryByIdRequest;
import com.alas.backend.dto.request.suggestedQuestionCategoryRequest.GetSuggestedQuestionCategoryListRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.suggestedQuestionCategoryResponse.SuggestedQuestionCategoryResponse;
import com.alas.backend.service.core.SuggestedQuestionCategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/alas/suggestedQuestionCategories")
@RequiredArgsConstructor
public class SuggestedQuestionCategoryController {

    private final SuggestedQuestionCategoryService categoryService;

    @PostMapping("/getAll")
    public ApiResponse<List<SuggestedQuestionCategoryResponse>> getAll(@RequestBody(required = false) GetSuggestedQuestionCategoryListRequest request) {
        return ApiResponse.success(MessageCode.GET_ALL_SUGGESTED_QUESTION_CATEGORY_SUCCESS.getMessage(), categoryService.getAll());
    }

    @PostMapping("/detail")
    public ApiResponse<SuggestedQuestionCategoryResponse> getById(@Valid @RequestBody GetSuggestedQuestionCategoryByIdRequest request) {
        return ApiResponse.success(MessageCode.GET_DETAIL_SUGGESTED_QUESTION_CATEGORY_SUCCESS.getMessage(), categoryService.getById(request.getId()));
    }
}

