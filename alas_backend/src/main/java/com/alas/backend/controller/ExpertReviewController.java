package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.expertReviewRequest.*;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.expertReviewResponse.ExpertReviewResponse;
import com.alas.backend.dto.response.expertReviewResponse.ExpertReviewStatisticResponse;
import com.alas.backend.service.core.ExpertReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/alas/expertReview")
@RequiredArgsConstructor
public class ExpertReviewController {

    private final ExpertReviewService expertReviewService;

    @PostMapping("/getAllByExpert")
    public ApiResponse<Page<ExpertReviewResponse>> getAllReviewByExpert(
            @RequestBody GetAllReviewByExpert request) {

        Page<ExpertReviewResponse> responses =
                expertReviewService.getAllReviewByExpert(request);

        return ApiResponse.success(
                MessageCode.GET_REVIEW_SUCCESS.getMessage(),
                responses
        );
    }

    @PostMapping("/getDetailExpertReview")
    public ApiResponse<ExpertReviewResponse> getDetailExpertReview(
            @RequestBody GetDetailExpertReviewRequest request) {

        ExpertReviewResponse response =
                expertReviewService.getDetailExpertReview(request);

        return ApiResponse.success(
                MessageCode.GET_DETAIL_REVIEW_SUCCESS.getMessage(),
                response
        );
    }


    @PostMapping("/create")
    public ApiResponse<ExpertReviewResponse> createReview(
            @RequestBody CreateExpertReviewRequest request) {

        ExpertReviewResponse response =
                expertReviewService.createReview(request);

        return ApiResponse.success(
                MessageCode.SEND_TO_EXPERT_SUCCESS.getMessage(),
                response
        );
    }

    @PostMapping("/statisticByExpert")
    public ApiResponse<ExpertReviewStatisticResponse> getReviewStatisticByExpert(
            @RequestBody ExpertStatisticRequest request) {

        ExpertReviewStatisticResponse response =
                expertReviewService.getReviewStatistic(request);

        return ApiResponse.success(
                MessageCode.GET_REVIEW_STATISTIC_SUCCESS.getMessage(),
                response
        );
    }

    @PostMapping("/filter")
    public ApiResponse<Page<ExpertReviewResponse>> filterReviews(
            @RequestBody ExpertReviewFilterRequest request) {

        Page<ExpertReviewResponse> response =
                expertReviewService.filterReviews(request);

        return ApiResponse.success(
                MessageCode.FILTER_REVIEW_SUCCESS.getMessage(),
                response
        );
    }

    @PostMapping("/updateExpertReview")
    public ApiResponse<ExpertReviewResponse> updateExpertReview(
            @RequestBody UpdateExpertReviewRequest request) {

        ExpertReviewResponse response =
                expertReviewService.updateExpertReview(request);

        return ApiResponse.success(
                MessageCode.UPDATE_REVIEW_SUCCESS.getMessage(),
                response
        );
    }
}