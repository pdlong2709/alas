package com.alas.backend.dto.request.aiRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class AiRequest {
    private Long userId;
    private Long sessionId;
    private String question;
}
