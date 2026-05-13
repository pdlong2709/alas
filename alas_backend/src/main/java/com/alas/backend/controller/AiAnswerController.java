package com.alas.backend.controller;

import com.alas.backend.common.enums.Granularity;
import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.aiAnswerRequest.GetAiAnswerByMessageIdRequest;
import com.alas.backend.dto.request.aiAnswerRequest.GetAiAnswerBySessionRequest;
import com.alas.backend.dto.request.aiAnswerRequest.ProcessingTimeStatisticsRequest;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.aiAnswerResponse.AiAnswerResponse;
import com.alas.backend.dto.response.aiAnswerResponse.TimeSeriesResponse;
import com.alas.backend.service.core.AiAnswerService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/alas/aiAnswers")
public class AiAnswerController {
    private final AiAnswerService aiAnswerService;

    @PostMapping("/getAllAiAnswerBySession")
    public ApiResponse<List<AiAnswerResponse>> getAllAiAnswerBySession(@RequestBody GetAiAnswerBySessionRequest getAiAnswerBySessionRequest) {
        return ApiResponse.success(MessageCode.GET_ALL_AIANSWER_BY_SESSION_SUCCESS.getMessage(), aiAnswerService.getAllAiAnswersBySessionId(getAiAnswerBySessionRequest));
    }

    @PostMapping("/getAiAnswerByMessageId")
    public ApiResponse<AiAnswerResponse> getAiAnswerByMessage(@RequestBody GetAiAnswerByMessageIdRequest getAiAnswerByMessageIdRequest) {
        return ApiResponse.success(MessageCode.GET_ALL_AIANSWER_BY_MESSAGE_SUCCESS.getMessage(), aiAnswerService.getAiAnswerByMessageIdRequest(getAiAnswerByMessageIdRequest));
    }

    @PostMapping("/statistics/processing-time")
    public ApiResponse<List<TimeSeriesResponse>> getProcessingTimeStatistics(
            @RequestBody ProcessingTimeStatisticsRequest processingTimeStatisticsRequest
    ) {
        return ApiResponse.success(
                MessageCode.GET_TIME_PROCESSING_STATISTIC_SUCCESS.getMessage(),
                aiAnswerService.getAverageProcessingTimeSeries(processingTimeStatisticsRequest.getGranularity())
        );
    }
}
