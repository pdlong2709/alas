package com.alas.backend.service.core;

import com.alas.backend.dto.response.authResponse.GoogleLoginResponse;

public interface GoogleAuthService {
    GoogleLoginResponse verifyIdToken(String idToken);
}
