package com.alas.backend.dto.request.querySessionRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class RenameSessionRequest {
    private Long userId;
    private Long sessionId;
    private String title;
}
