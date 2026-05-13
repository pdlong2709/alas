package com.alas.backend.dto.request.aiFeedbackRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class CreateAiAnswerFeedbackRequest {
    private Long userId;
    private Long messageId;
    private String comment;
    private Boolean isLike;
    private Integer rating;
}
