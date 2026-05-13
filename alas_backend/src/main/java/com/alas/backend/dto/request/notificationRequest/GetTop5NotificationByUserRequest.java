package com.alas.backend.dto.request.notificationRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class GetTop5NotificationByUserRequest {
    private Long userId;
}
