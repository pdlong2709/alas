package com.alas.backend.dto.request.userRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class GetRandomExpertRequest {
    private Long userId;
    private Long messageId;
}
