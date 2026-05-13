package com.alas.backend.controller.admin;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.suggestedQuestionRequest.CreateSuggestedQuestionRequest;
import com.alas.backend.dto.request.suggestedQuestionRequest.DeleteSuggestedQuestionRequest;
import com.alas.backend.dto.request.suggestedQuestionRequest.UpdateSuggestedQuestionRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.suggestedQuestionResponse.SuggestedQuestionResponse;
import com.alas.backend.service.core.SuggestedQuestionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/alas/admin/suggestedQuestions")
@RequiredArgsConstructor
public class AdminSuggestedQuestionController {

    private final SuggestedQuestionService suggestedQuestionService;

    @PostMapping
    public ApiResponse<SuggestedQuestionResponse> create(
            @Valid @RequestBody CreateSuggestedQuestionRequest request,
            Authentication authentication) {
        Long adminId = Long.parseLong(authentication.getName());
        return ApiResponse.success(MessageCode.CREATE_SUGGESTED_QUESTION_SUCCESS.getMessage(), suggestedQuestionService.create(request, adminId));
    }

    @PutMapping
    public ApiResponse<SuggestedQuestionResponse> update(@Valid @RequestBody UpdateSuggestedQuestionRequest request) {
        return ApiResponse.success(MessageCode.UPDATE_SUGGESTED_QUESTION_SUCCESS.getMessage(), suggestedQuestionService.update(request.getId(), request));
    }

    @DeleteMapping
    public ApiResponse<Void> delete(@Valid @RequestBody DeleteSuggestedQuestionRequest request) {
        suggestedQuestionService.delete(request.getId());
        return ApiResponse.success(MessageCode.DELETE_SUGGESTED_QUESTION_SUCCESS.getMessage(), null);
    }
}

