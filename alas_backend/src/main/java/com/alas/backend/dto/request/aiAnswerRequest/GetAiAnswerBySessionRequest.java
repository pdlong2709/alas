package com.alas.backend.dto.request.aiAnswerRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class GetAiAnswerBySessionRequest {
    private Long userId;
    private Long sessionId;
}
