package com.alas.backend.dto.request.suggestedQuestionCategoryRequest;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class GetSuggestedQuestionCategoryByIdRequest {
    @NotNull(message = "Id chủ đề không được để trống")
    private Long id;
}

