package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.notificationRequest.*;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.notificationResponse.NotificationCountResponse;
import com.alas.backend.dto.response.notificationResponse.NotificationResponse;
import com.alas.backend.service.core.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/alas/notifications")
public class NotificationController {
    private final NotificationService notificationService;

    @PostMapping("/getAllNotificationsByUser")
    public ApiResponse<Page<NotificationResponse>> getAllNotificationsByUser(@RequestBody GetAllNotificationByUserRequest getAllNotificationByUserRequest){
        return ApiResponse.success(MessageCode.GET_ALL_NOTIFICATIONS_BY_USER_SUCCESS.getMessage(), notificationService.getAllNotificationsByUser(getAllNotificationByUserRequest));
    }

    @PostMapping("/getTop5NewestNotificationsByUser")
    public ApiResponse<List<NotificationResponse>> getTop5NewestNotificationsByUser(@RequestBody GetTop5NotificationByUserRequest getTop5NotificationByUserRequest){
        return ApiResponse.success(MessageCode.GET_TOP_5_NEWEST_NOTIFICATION_BY_USER_SUCCESS.getMessage(), notificationService.getTop5NewestNotificationsByUser(getTop5NotificationByUserRequest));
    }

    @PostMapping("/countNotificationByUser")
    public ApiResponse<NotificationCountResponse> countNotificationByUser(@RequestBody CountNotificationByUserRequest countNotificationByUserRequest){
        return ApiResponse.success(MessageCode.COUNT_NOTIFICATION_SUCCESS.getMessage(), notificationService.countNotificationByUser(countNotificationByUserRequest));
    }

    @PostMapping("/detail")
    public ApiResponse<NotificationResponse> getDetailNotification(@RequestBody DetailNotificationRequest detailNotificationRequest){
        return ApiResponse.success(MessageCode.GET_DETAIL_NOTIFICATION_SUCCESS.getMessage(), notificationService.getDetailNotification(detailNotificationRequest));
    }

    @PostMapping("/filterNotification")
    public ApiResponse<Page<NotificationResponse>> filterNotification(@RequestBody FilterNotificationRequest request) {
        return ApiResponse.success(MessageCode.FILTER_NOTIFICATION_SUCCESS.getMessage(), notificationService.filterNotifications(request));
    }

    @PostMapping("/markAsReadNotification")
    public ApiResponse<?> markAsReadNotification (@RequestBody MarkAsReadNotiRequest markAsReadNotiRequest){
        notificationService.markAsReadNotification(markAsReadNotiRequest);
        return ApiResponse.success(MessageCode.MARK_AS_READ_NOTIFICATION.getMessage(), null);
    }

    @PostMapping("/markAllAsReadNotification")
    public ApiResponse<?> markAllAsReadNotification (@RequestBody MarkAllAsReadNotiRequest markAllAsReadNotiRequest){
        notificationService.markAllAsReadNotification(markAllAsReadNotiRequest);
        return ApiResponse.success(MessageCode.MARK_AS_READ_NOTIFICATION.getMessage(), null);
    }
}
