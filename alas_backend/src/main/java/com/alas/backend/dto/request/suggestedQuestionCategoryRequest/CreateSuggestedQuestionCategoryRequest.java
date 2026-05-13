package com.alas.backend.dto.request.suggestedQuestionCategoryRequest;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class CreateSuggestedQuestionCategoryRequest {
    @NotBlank(message = "Tên chủ đề không được để trống")
    private String name;
}

