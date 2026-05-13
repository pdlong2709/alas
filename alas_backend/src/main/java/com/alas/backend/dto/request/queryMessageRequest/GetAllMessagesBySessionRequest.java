package com.alas.backend.dto.request.queryMessageRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class GetAllMessagesBySessionRequest {
    private Long userId;
    private Long sessionId;
}
