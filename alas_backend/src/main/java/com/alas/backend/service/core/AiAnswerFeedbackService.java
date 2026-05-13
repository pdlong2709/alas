package com.alas.backend.service.core;

import com.alas.backend.dto.request.aiFeedbackRequest.CreateAiAnswerFeedbackRequest;

public interface AiAnswerFeedbackService {
    void createAiAnswerFeedback(CreateAiAnswerFeedbackRequest createAiAnswerFeedbackRequest);
}
