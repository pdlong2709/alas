package com.alas.backend.dto.request.suggestedQuestionCategoryRequest;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class UpdateSuggestedQuestionCategoryRequest {
    @NotNull(message = "Id chủ đề không được để trống")
    private Long id;

    @NotBlank(message = "Tên chủ đề không được để trống")
    private String name;
}

