package com.alas.backend.dto.request.notificationRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class GetAllNotificationByUserRequest {
    private Long userId;
    private int page = 0;
    private int size = 10;
}
