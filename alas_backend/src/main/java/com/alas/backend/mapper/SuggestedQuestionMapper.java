package com.alas.backend.mapper;

import com.alas.backend.dto.response.suggestedQuestionResponse.SuggestedQuestionResponse;
import com.alas.backend.model.SuggestedQuestion;

import java.util.List;

public class SuggestedQuestionMapper {

    public static SuggestedQuestionResponse toResponse(SuggestedQuestion question) {
        return new SuggestedQuestionResponse(
                question.getId(),
                question.getQuestion(),
                question.getCategory().getId(),
                question.getCategory().getName()
        );
    }

    public static List<SuggestedQuestionResponse> toResponseList(List<SuggestedQuestion> questions) {
        return questions.stream().map(SuggestedQuestionMapper::toResponse).toList();
    }
}

