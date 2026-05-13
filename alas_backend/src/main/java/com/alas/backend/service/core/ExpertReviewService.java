package com.alas.backend.service.core;

import com.alas.backend.dto.request.expertReviewRequest.*;
import com.alas.backend.dto.response.expertReviewResponse.ExpertReviewResponse;
import com.alas.backend.dto.response.expertReviewResponse.ExpertReviewStatisticResponse;
import org.springframework.data.domain.Page;

public interface ExpertReviewService {
    Page<ExpertReviewResponse> getAllReviewByExpert(GetAllReviewByExpert request);

    ExpertReviewResponse createReview(CreateExpertReviewRequest request);

    ExpertReviewStatisticResponse getReviewStatistic(ExpertStatisticRequest request);

    Page<ExpertReviewResponse> filterReviews(ExpertReviewFilterRequest request);

    ExpertReviewResponse getDetailExpertReview(GetDetailExpertReviewRequest getDetailExpertReviewRequest);

    ExpertReviewResponse updateExpertReview(UpdateExpertReviewRequest updateExpertReviewRequest);
}
