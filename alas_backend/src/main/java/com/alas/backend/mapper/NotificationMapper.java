package com.alas.backend.mapper;

import com.alas.backend.dto.response.notificationResponse.NotificationResponse;
import com.alas.backend.model.Notification;
import org.springframework.data.domain.Page;

import java.util.List;

public class NotificationMapper {
    public static NotificationResponse toNotificationResponse(Notification notification) {
        if (notification == null) {
            return null;
        }
        NotificationResponse notificationResponse = new NotificationResponse();
        notificationResponse.setId(notification.getId());
        if (notification.getUser() != null) {
            notificationResponse.setUserId(notification.getUser().getId());
        }
        notificationResponse.setType(notification.getType());
        notificationResponse.setTitle(notification.getTitle());
        notificationResponse.setMessage(notification.getMessage());
        notificationResponse.setTargetType(notification.getTargetType());
        notificationResponse.setTargetId(notification.getTargetId());
        notificationResponse.setRedirectUrl(notification.getRedirectUrl());
        notificationResponse.setIsRead(notification.getIsRead());
        notificationResponse.setReadAt(notification.getReadAt());
        notificationResponse.setCreatedAt(notification.getCreatedAt());
        return notificationResponse;
    }

    public static List<NotificationResponse> toNotificationResponseList(List<Notification> notifications) {
        if (notifications == null) {
            return null;
        }
        return notifications.stream()
                .map(NotificationMapper::toNotificationResponse)
                .toList();
    }

    public static Page<NotificationResponse> toNotificationResponsePage(Page<Notification> notificationPage) {
        if (notificationPage == null) {
            return Page.empty();
        }
        return notificationPage.map(NotificationMapper::toNotificationResponse);
    }



}