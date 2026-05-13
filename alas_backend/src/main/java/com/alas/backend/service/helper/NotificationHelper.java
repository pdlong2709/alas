package com.alas.backend.service.helper;

import com.alas.backend.common.enums.*;
import com.alas.backend.model.AIAnswer;
import com.alas.backend.model.Notification;
import com.alas.backend.model.User;
import com.alas.backend.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class NotificationHelper {

    private final NotificationRepository notificationRepository;

    public void createNotification(User user, String question, AIAnswer aiAnswer) {
        try {
            Notification notification = new Notification();
            notification.setUser(user);
            notification.setType(NotificationType.AI_ANSWER_READY);
            notification.setTitle("Câu trả lời đã sẵn sàng");
            notification.setMessage(
                    "Câu hỏi \"" + truncateQuestion(question) + "\" đã được AI phản hồi");
            notification.setTargetType(NotificationTargetType.QUERY_SESSION);
            notification.setTargetId(aiAnswer.getSession().getId());
            notification.setRedirectUrl("/ai-consultation?sessionId=" + aiAnswer.getSession().getId() + "&aiAnswerId="+aiAnswer.getQueryMessage().getId());
            notificationRepository.save(notification);
        } catch (Exception e) {

        }
    }

    private String truncateQuestion(String question) {
        if (question == null) return "";
        if (question.length() <= 50) return question;
        return question.substring(0, 47) + "...";
    }
}