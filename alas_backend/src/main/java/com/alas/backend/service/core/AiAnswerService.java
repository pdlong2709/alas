package com.alas.backend.service.core;

import com.alas.backend.common.enums.Granularity;
import com.alas.backend.dto.request.aiAnswerRequest.GetAiAnswerByMessageIdRequest;
import com.alas.backend.dto.request.aiAnswerRequest.GetAiAnswerBySessionRequest;
import com.alas.backend.dto.response.aiAnswerResponse.AiAnswerResponse;
import com.alas.backend.dto.response.aiAnswerResponse.TimeSeriesResponse;

import java.util.List;

public interface AiAnswerService {
    List<AiAnswerResponse> getAllAiAnswersBySessionId(GetAiAnswerBySessionRequest getAiAnswerBySessionRequest);

    AiAnswerResponse getAiAnswerByMessageIdRequest(GetAiAnswerByMessageIdRequest getAiAnswerByMessageIdRequest);

    List<TimeSeriesResponse> getAverageProcessingTimeSeries(Granularity granularity);
}
