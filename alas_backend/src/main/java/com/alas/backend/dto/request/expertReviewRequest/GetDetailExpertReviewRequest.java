package com.alas.backend.dto.request.expertReviewRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class GetDetailExpertReviewRequest {
    private Long userId;
    private Long expertReviewId;
}
