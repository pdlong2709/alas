package com.alas.backend.service.helper;

import com.alas.backend.common.enums.*;
import com.alas.backend.dto.response.aiResponse.AiAnswerResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.model.QueryMessage;
import com.alas.backend.model.QuerySession;
import com.alas.backend.model.User;
import com.alas.backend.repository.QueryMessageRepository;
import com.alas.backend.repository.QuerySessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
public class SessionHelper {

    private final QuerySessionRepository sessionRepository;
    private final QueryMessageRepository messageRepository;

    public QuerySession getOrCreateSession(Long sessionId, User user) {
        if (sessionId != null) {
            return sessionRepository.findById(sessionId)
                    .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_QUERY_SESSION));
        }

        QuerySession newSession = new QuerySession();
        newSession.setUser(user);
        newSession.setTitle("Tư vấn pháp lý");
        newSession.setCreatedAt(LocalDateTime.now());

        return sessionRepository.save(newSession);
    }

    public void validateSessionAccess(QuerySession session, User user) {
        if (!user.getId().equals(session.getUser().getId())) {
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }
    }

    public QueryMessage saveUserMessage(QuerySession session, String question) {
        QueryMessage message = new QueryMessage();
        message.setSession(session);
        message.setSender(MessageSender.USER);
        message.setContent(question);
        message.setSyncedToPinecone(false);
        message.setCreatedAt(LocalDateTime.now());

        return messageRepository.save(message);
    }

    public void updateSessionMetadata(QuerySession session,
                                      String question,
                                      AiAnswerResponse response) {
        try {
            String title = question;
            if (question.length() > 100) {
                title = question.substring(0, 97) + "...";
            }
            session.setTitle(title);

            session.setComplexityLevel(determineComplexityLevel(response));

            sessionRepository.save(session);
        } catch (Exception e) {
            throw new BusinessException(ErrorCode.INTERNAL_ERROR);
        }
    }

    private ComplexityLevel determineComplexityLevel(AiAnswerResponse response) {
        if (response.getConfidenceLevel() != null) {
            double confidence = response.getConfidenceLevel().doubleValue();
            if (confidence >= 0.8) {
                return ComplexityLevel.HIGH;
            }
            if (confidence >= 0.5) {
                return ComplexityLevel.MEDIUM;
            }
            return ComplexityLevel.LOW;
        }

        int citationCount = response.getCitations() != null ? response.getCitations().size() : 0;
        int actionStepCount = response.getActionSteps() != null ? response.getActionSteps().size() : 0;

        if (citationCount > 5 || actionStepCount > 5) {
            return ComplexityLevel.HIGH;
        }
        if (citationCount > 2 || actionStepCount > 2) {
            return ComplexityLevel.MEDIUM;
        }

        return ComplexityLevel.LOW;
    }
}