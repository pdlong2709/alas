package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.aiFeedbackRequest.CreateAiAnswerFeedbackRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.service.core.AiAnswerFeedbackService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/alas/aiAnswerFeedbacks")
public class AiAnswerFeedbackController {
    private final AiAnswerFeedbackService aiAnswerFeedbackService;

    @PostMapping("/createNewAiAnswerFeedback")
    public ApiResponse<?> createNewAiAnswerFeedback (@RequestBody CreateAiAnswerFeedbackRequest createAiAnswerFeedbackRequest){
        aiAnswerFeedbackService.createAiAnswerFeedback(createAiAnswerFeedbackRequest);
        return ApiResponse.success(MessageCode.CREATE_AI_ANSWER_FEEDBACK_SUCCESS.getMessage(), null);
    }
}
