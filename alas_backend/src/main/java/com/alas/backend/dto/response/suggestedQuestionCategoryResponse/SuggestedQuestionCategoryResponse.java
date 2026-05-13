package com.alas.backend.dto.response.suggestedQuestionCategoryResponse;

import com.alas.backend.common.enums.SuggestedQuestionStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class SuggestedQuestionCategoryResponse {
    private Long id;
    private String name;
    private SuggestedQuestionStatus status;
}

