package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.*;
import com.alas.backend.dto.request.aiFeedbackRequest.CreateAiAnswerFeedbackRequest;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.model.*;
import com.alas.backend.repository.*;
import com.alas.backend.service.core.AiAnswerFeedbackService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AiAnswerFeedbackServiceImpl implements AiAnswerFeedbackService {
    private final AiAnswerFeedbackRepository aiAnswerFeedbackRepository;
    private final UserRepository userRepository;
    private final QueryMessageRepository queryMessageRepository;
    private final QuerySessionRepository querySessionRepository;
    private final NotificationRepository notificationRepository;

    @Override
    public void createAiAnswerFeedback(CreateAiAnswerFeedbackRequest createAiAnswerFeedbackRequest) {
        if(createAiAnswerFeedbackRequest.getUserId() == null){
            throw new BusinessException(ErrorCode.EMPTY_USER);
        }

        User foundUser = userRepository
                .findById(createAiAnswerFeedbackRequest.getUserId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        if(foundUser.getRole() == UserRole.EXPERT || foundUser.getRole() == UserRole.ADMIN){
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        if(createAiAnswerFeedbackRequest.getMessageId() == null){
            throw new BusinessException(ErrorCode.EMPTY_AI_ANSWER);
        }

        QueryMessage foundMessage = queryMessageRepository
                .findById(createAiAnswerFeedbackRequest.getMessageId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_AI_ANSWER));

        if(!foundMessage.getSender().equals(MessageSender.AI)){
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        QuerySession foundQuerySession = querySessionRepository
                .findById(foundMessage.getSession().getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND_QUERY_SESSION));

        if(!foundUser.getId().equals(foundQuerySession.getUser().getId())){
            throw new BusinessException(ErrorCode.ACCESS_DENIED);
        }

        AIAnswerFeedback newFeedback = new AIAnswerFeedback();
        newFeedback.setUser(foundUser);
        newFeedback.setQueryMessage(foundMessage);
        newFeedback.setComment(createAiAnswerFeedbackRequest.getComment());
        newFeedback.setIsLike(createAiAnswerFeedbackRequest.getIsLike());
        newFeedback.setRating(createAiAnswerFeedbackRequest.getRating());

        AIAnswerFeedback saveFeedback = aiAnswerFeedbackRepository.save(newFeedback);

        Notification newNotification = new Notification();
        newNotification.setUser(foundUser);
        newNotification.setType(NotificationType.FEEDBACK_CREATED);
        newNotification.setTitle(MessageCode.CREATE_AI_ANSWER_FEEDBACK_SUCCESS.getMessage());
        newNotification.setMessage("Bạn vừa feedback cho câu trả lời trong phiên chat \"<b><i>" + foundQuerySession.getTitle() + "</i></b>\"");
        newNotification.setTargetType(NotificationTargetType.FEEDBACK);
        newNotification.setTargetId(saveFeedback.getId());
        newNotification.setRedirectUrl("/ai-consultation");
        notificationRepository.save(newNotification);
    }
}
