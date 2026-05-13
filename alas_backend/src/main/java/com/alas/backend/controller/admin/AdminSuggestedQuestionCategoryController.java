package com.alas.backend.controller.admin;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.suggestedQuestionCategoryRequest.CreateSuggestedQuestionCategoryRequest;
import com.alas.backend.dto.request.suggestedQuestionCategoryRequest.DeleteSuggestedQuestionCategoryRequest;
import com.alas.backend.dto.request.suggestedQuestionCategoryRequest.UpdateSuggestedQuestionCategoryRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.suggestedQuestionCategoryResponse.SuggestedQuestionCategoryResponse;
import com.alas.backend.service.core.SuggestedQuestionCategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/alas/admin/suggestedQuestionCategories")
@RequiredArgsConstructor
public class AdminSuggestedQuestionCategoryController {

    private final SuggestedQuestionCategoryService categoryService;

    @PostMapping
    public ApiResponse<SuggestedQuestionCategoryResponse> create(@Valid @RequestBody CreateSuggestedQuestionCategoryRequest request) {
        return ApiResponse.success(MessageCode.CREATE_SUGGESTED_QUESTION_CATEGORY_SUCCESS.getMessage(), categoryService.create(request));
    }

    @PutMapping
    public ApiResponse<SuggestedQuestionCategoryResponse> update(@Valid @RequestBody UpdateSuggestedQuestionCategoryRequest request) {
        return ApiResponse.success(MessageCode.UPDATE_SUGGESTED_QUESTION_CATEGORY_SUCCESS.getMessage(), categoryService.update(request.getId(), request));
    }

    @DeleteMapping
    public ApiResponse<Void> delete(@Valid @RequestBody DeleteSuggestedQuestionCategoryRequest request) {
        categoryService.delete(request.getId());
        return ApiResponse.success(MessageCode.DELETE_SUGGESTED_QUESTION_CATEGORY_SUCCESS.getMessage(), null);
    }
}

