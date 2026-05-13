package com.alas.backend.dto.request.aiAnswerRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class GetAiAnswerByMessageIdRequest {
    private Long messageId;
}
