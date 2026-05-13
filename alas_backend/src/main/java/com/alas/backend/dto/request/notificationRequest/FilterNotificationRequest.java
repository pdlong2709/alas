package com.alas.backend.dto.request.notificationRequest;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@NoArgsConstructor
@AllArgsConstructor
@Data
@Builder
public class FilterNotificationRequest {
    private Long userId;
    private String keyword;
    private Boolean isRead;
    private LocalDateTime createdFrom;
    private LocalDateTime createdTo;
    private Integer page;
    private Integer size;
}