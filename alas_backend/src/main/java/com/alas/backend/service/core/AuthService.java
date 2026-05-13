package com.alas.backend.service.core;

import com.alas.backend.dto.request.authRequest.*;
import com.alas.backend.dto.response.authResponse.AuthRes;
import com.alas.backend.dto.response.authResponse.RegisterResponse;
import com.alas.backend.model.RefreshToken;

public interface AuthService {
    AuthRes login(LoginRequest loginRequest, String ip, String device);
    AuthRes googleLogin(GoogleLoginRequest googleLoginRequest, String ip, String device);
    void register(RegisterRequest registerRequest);
    RegisterResponse verifyOtp(VerifyOtpRequest verifyOtpRequest);
    void forgotPassword(ForgotPasswordRequest forgotPasswordRequest);
    void verifyOtpForgotPassword(VerifyOtpRequest verifyOtpRequest);
    void resetPassword(ResetPasswordRequest resetPasswordRequest);
    void changePassword(ChangePasswordRequest changePasswordRequest);
    RefreshToken createRefreshToken(Long userId, String ip, String device);
    AuthRes processRefreshToken(String incomingTokenStr);
    void logout(String incomingRefreshTokenStr);
}
