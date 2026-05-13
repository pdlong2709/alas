package com.alas.backend.mapper;

import com.alas.backend.dto.response.suggestedQuestionCategoryResponse.SuggestedQuestionCategoryResponse;
import com.alas.backend.model.SuggestedQuestionCategory;

import java.util.List;

public class SuggestedQuestionCategoryMapper {

    public static SuggestedQuestionCategoryResponse toResponse(SuggestedQuestionCategory category) {
        return new SuggestedQuestionCategoryResponse(
                category.getId(),
                category.getName(),
                category.getStatus()
        );
    }

    public static List<SuggestedQuestionCategoryResponse> toResponseList(List<SuggestedQuestionCategory> categories) {
        return categories.stream().map(SuggestedQuestionCategoryMapper::toResponse).toList();
    }
}

