package com.alas.backend.dto.response.expertReviewResponse;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class ExpertReviewStatisticResponse {
    private Long totalReviews;
    private Long pendingCount;
    private Long reviewedCount;
}