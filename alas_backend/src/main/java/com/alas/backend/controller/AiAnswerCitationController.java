package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.aiAnswerCitationRequest.GetAllCitationsByAnswerRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.aiAnswerCitationResponse.AiAnswerCitationResponse;
import com.alas.backend.service.core.AiAnswerCitationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/alas/aiAnswerCitations")
public class AiAnswerCitationController {
    private final AiAnswerCitationService aiAnswerCitationService;

    @PostMapping("/getAllAiAnswerCitationByAnswer")
    public ApiResponse<List<AiAnswerCitationResponse>> getAllAiAnswerCitationByAnswer (@RequestBody GetAllCitationsByAnswerRequest getAllCitationsByAnswerRequest){
        return ApiResponse.success(MessageCode.GET_ALL_AI_ANSWER_CITATION_BY_ANSWER_SUCCESS.getMessage(), aiAnswerCitationService.getAllAiAnswerCitationsByAnswer(getAllCitationsByAnswerRequest));
    }
}
