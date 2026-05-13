package com.alas.backend.dto.request.suggestedQuestionRequest;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class GetSuggestedQuestionByIdRequest {
    @NotNull(message = "Id câu hỏi không được để trống")
    private Long id;
}

