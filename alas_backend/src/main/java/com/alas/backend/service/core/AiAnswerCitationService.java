package com.alas.backend.service.core;

import com.alas.backend.dto.request.aiAnswerCitationRequest.GetAllCitationsByAnswerRequest;
import com.alas.backend.dto.response.aiAnswerCitationResponse.AiAnswerCitationResponse;

import java.util.List;

public interface AiAnswerCitationService {
    List<AiAnswerCitationResponse> getAllAiAnswerCitationsByAnswer(GetAllCitationsByAnswerRequest getAllCitationsByAnswerRequest);
}
