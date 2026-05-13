package com.alas.backend.dto.response.notificationResponse;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class NotificationCountResponse {

    private Long totalNotifications;
    private Long totalUnreadNotifications;
}