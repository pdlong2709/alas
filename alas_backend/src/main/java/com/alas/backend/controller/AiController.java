package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.aiRequest.AiRequest;
import com.alas.backend.dto.request.aiRequest.RegenerateMessageRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.aiResponse.AiAnswerResponse;
import com.alas.backend.service.core.AIService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/alas/ai")
@RequiredArgsConstructor
public class AiController {

    private final AIService aiChatService;

    @PostMapping("/ai-consulting")
    public ApiResponse<AiAnswerResponse> ask(@RequestBody AiRequest aiRequest) {
        return ApiResponse.success(MessageCode.AI_RESPONSE_SUCCESS.getMessage(), aiChatService.ask(aiRequest));
    }

    @PostMapping("/re-generate")
    public ApiResponse<AiAnswerResponse> reGenerate(@RequestBody RegenerateMessageRequest regenerateMessageRequest) {
        return ApiResponse.success(MessageCode.AI_RESPONSE_SUCCESS.getMessage(),
                aiChatService.reGenerateMessage(regenerateMessageRequest));
    }
}