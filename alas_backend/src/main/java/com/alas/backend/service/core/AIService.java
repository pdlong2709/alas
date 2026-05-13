package com.alas.backend.service.core;

import com.alas.backend.dto.request.aiRequest.AiRequest;
import com.alas.backend.dto.request.aiRequest.RegenerateMessageRequest;
import com.alas.backend.dto.response.aiResponse.AiAnswerResponse;


public interface AIService {
    AiAnswerResponse ask(AiRequest request);

    AiAnswerResponse reGenerateMessage(RegenerateMessageRequest request);
}
