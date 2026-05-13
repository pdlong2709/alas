package com.alas.backend.dto.request.suggestedQuestionRequest;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class SearchSuggestedQuestionRequest {
    @NotBlank(message = "Từ khóa không được để trống")
    private String keyword;

    private Integer limit;
}

