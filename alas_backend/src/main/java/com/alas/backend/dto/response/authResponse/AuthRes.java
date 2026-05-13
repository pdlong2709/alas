package com.alas.backend.dto.response.authResponse;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Data
public class AuthRes {
    private LoginResponse loginResponse;
    private String refreshToken;
}
