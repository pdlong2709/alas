package com.alas.backend.dto.request.aiRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class RegenerateMessageRequest {
    private Long messageId;
}
