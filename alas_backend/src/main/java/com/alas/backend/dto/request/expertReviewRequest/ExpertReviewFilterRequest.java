package com.alas.backend.dto.request.expertReviewRequest;

import com.alas.backend.common.enums.ReviewStatus;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class ExpertReviewFilterRequest {
    private Long expertId;
    private ReviewStatus status;
    private LocalDateTime fromDate;
    private LocalDateTime toDate;
    private int page;
    private int size;
}