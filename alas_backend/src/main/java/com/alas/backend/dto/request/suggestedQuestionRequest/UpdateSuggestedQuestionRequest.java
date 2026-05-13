package com.alas.backend.dto.request.suggestedQuestionRequest;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class UpdateSuggestedQuestionRequest {
    @NotNull(message = "Id câu hỏi không được để trống")
    private Long id;

    @NotNull(message = "Category id không được để trống")
    private Long categoryId;

    @NotBlank(message = "Câu hỏi không được để trống")
    private String question;
}

