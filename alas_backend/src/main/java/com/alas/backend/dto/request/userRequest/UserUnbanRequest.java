package com.alas.backend.dto.request.userRequest;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class UserUnbanRequest {
    private Long userId;
    private String reason;
}
