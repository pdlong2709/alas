package com.alas.backend.dto.response.suggestedQuestionResponse;

import com.alas.backend.common.enums.SuggestedQuestionStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class SuggestedQuestionResponse {
    private Long id;
    private String question;
    private Long categoryId;
    private String categoryName;
}

