package com.alas.backend.service.core;

import com.alas.backend.dto.request.notificationRequest.*;
import com.alas.backend.dto.response.notificationResponse.NotificationCountResponse;
import com.alas.backend.dto.response.notificationResponse.NotificationResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface NotificationService {
    void createNotification(CreateNotificationRequest createNotificationRequest);

    Page<NotificationResponse> getAllNotificationsByUser(GetAllNotificationByUserRequest getAllNotificationByUser);

    List<NotificationResponse> getTop5NewestNotificationsByUser(GetTop5NotificationByUserRequest getTop5NotificationByUserRequest);

    NotificationCountResponse countNotificationByUser(CountNotificationByUserRequest countNotificationByUser);

    NotificationResponse getDetailNotification(DetailNotificationRequest detailNotificationRequest);

    Page<NotificationResponse> filterNotifications(FilterNotificationRequest filterNotificationRequest);

    void markAsReadNotification (MarkAsReadNotiRequest markAsReadNotiRequest);

    void markAllAsReadNotification (MarkAllAsReadNotiRequest markAllAsReadNotiRequest);
}
