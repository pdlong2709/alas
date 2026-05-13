package com.alas.backend.dto.request.notificationRequest;

import com.alas.backend.common.enums.NotificationTargetType;
import com.alas.backend.common.enums.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class CreateNotificationRequest {
    private Long userId;
    private NotificationType notificationType;
    private String title;
    private String message;
    private NotificationTargetType targetType;
    private Long targetId;
    private String redirectUrl;
}
