package com.alas.backend.service.helper;

import com.alas.backend.dto.request.aiRequest.AiRequest;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import org.springframework.stereotype.Component;

@Component
public class ValidationHelper {

    private static final int MIN_QUESTION_LENGTH = 4;
    private static final int MAX_QUESTION_LENGTH = 2000;
    public void validateAiRequest(AiRequest request) {
        if (request.getUserId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        if (request.getSessionId() == null) {
            throw new BusinessException(ErrorCode.EMPTY_QUERY_SESSION);
        }

        if (request.getQuestion() == null || request.getQuestion().trim().isEmpty()) {
            throw new BusinessException(ErrorCode.EMPTY_QUERY_QUESTION);
        }

        String trimmedQuestion = request.getQuestion().trim();

        if (trimmedQuestion.length() < MIN_QUESTION_LENGTH) {
            throw new BusinessException(ErrorCode.MIN_QUERY_QUESTION);
        }

        if (trimmedQuestion.length() > MAX_QUESTION_LENGTH) {
            throw new BusinessException(ErrorCode.MAX_QUERY_QUESTION);
        }
    }
}