package com.alas.backend.dto.request.notificationRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class DetailNotificationRequest {
    private Long notificationId;
    private Long userId;
}
