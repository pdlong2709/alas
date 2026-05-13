package com.alas.backend.dto.request.expertReviewRequest;

import com.alas.backend.common.enums.ReviewStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class CreateExpertReviewRequest {
    private Long userId;
    private Long messageId;
    private Long expertId;
}