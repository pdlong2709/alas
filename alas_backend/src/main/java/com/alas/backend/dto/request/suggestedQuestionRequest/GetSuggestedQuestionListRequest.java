package com.alas.backend.dto.request.suggestedQuestionRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class GetSuggestedQuestionListRequest {
    private Long categoryId;
}

