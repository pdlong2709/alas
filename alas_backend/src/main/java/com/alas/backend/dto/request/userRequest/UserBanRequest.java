package com.alas.backend.dto.request.userRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class UserBanRequest {
    private Long userId;
    private String reason;
}
