package com.alas.backend.controller;

import com.alas.backend.common.enums.MessageCode;
import com.alas.backend.dto.request.authRequest.*;
import com.alas.backend.dto.response.ApiResponse;
import com.alas.backend.dto.response.authResponse.AuthRes;
import com.alas.backend.dto.response.authResponse.LoginResponse;
import com.alas.backend.dto.response.authResponse.RegisterResponse;
import com.alas.backend.service.core.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/alas/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest loginRequest, HttpServletRequest request, HttpServletResponse response) {
        String ip = request.getRemoteAddr();
        String device = request.getHeader("User-Agent");

        AuthRes authRes = authService.login(loginRequest, ip, device);
        ResponseCookie refreshTokenCookie = ResponseCookie.from("refresh_token", authRes.getRefreshToken())
                .httpOnly(true)
                .path("/alas/auth")
                .maxAge(30 * 24 * 60 * 60)
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, refreshTokenCookie.toString());
        return ApiResponse.success(MessageCode.LOGIN_SUCCESS.getMessage(), authRes.getLoginResponse());
    }

    @PostMapping("/googleLogin")
    public ApiResponse<LoginResponse> googleLogin(@Valid @RequestBody GoogleLoginRequest googleLoginRequest, HttpServletRequest request, HttpServletResponse response) {
        String ip = request.getRemoteAddr();
        String device = request.getHeader("User-Agent");

        AuthRes authRes = authService.googleLogin(googleLoginRequest, ip, device);
        ResponseCookie refreshTokenCookie = ResponseCookie.from("refresh_token", authRes.getRefreshToken())
                .httpOnly(true)
                .path("/alas/auth")
                .maxAge(30 * 24 * 60 * 60)
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, refreshTokenCookie.toString());
        return ApiResponse.success(MessageCode.GOOGLE_LOGIN_SUCCESS.getMessage(), authRes.getLoginResponse());
    }

    @PostMapping("/refreshToken")
    public ApiResponse<LoginResponse> refreshToken(@CookieValue(name = "refresh_token", required = false) String token, HttpServletRequest request, HttpServletResponse response) {
        AuthRes authRes = authService.processRefreshToken(token);

        ResponseCookie refreshTokenCookie = ResponseCookie.from("refresh_token", authRes.getRefreshToken())
                .httpOnly(true)
                .path("/alas/auth")
                .maxAge(30 * 24 * 60 * 60)
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, refreshTokenCookie.toString());
        return ApiResponse.success(MessageCode.LOGIN_SUCCESS.getMessage(), authRes.getLoginResponse());
    }

    @PostMapping("/register")
    public ApiResponse<?> register(@Valid @RequestBody RegisterRequest registerRequest) {
        authService.register(registerRequest);
        return ApiResponse.success(MessageCode.REGISTER_EMAIL_SENT.getMessage(), null);
    }

    @PostMapping("/verifyOtp")
    public ApiResponse<RegisterResponse> verifyOtp(@Valid @RequestBody VerifyOtpRequest verifyOtpRequest) {
        return ApiResponse.success(MessageCode.VERIFY_OTP_SUCCESS.getMessage(), authService.verifyOtp(verifyOtpRequest));
    }

    @PostMapping("/forgotPassword")
    public ApiResponse<?> forgotPassword(@Valid @RequestBody ForgotPasswordRequest forgotPasswordRequest){
        authService.forgotPassword(forgotPasswordRequest);
        return ApiResponse.success(MessageCode.FORGOT_PASSWORD_EMAIL_SENT.getMessage(), null);
    }

    @PostMapping("/verifyOtpForgotPassword")
    public ApiResponse<?> verifyOtpForgotPassword(@Valid @RequestBody VerifyOtpRequest verifyOtpRequest){
        authService.verifyOtpForgotPassword(verifyOtpRequest);
        return ApiResponse.success(MessageCode.VERIFY_OTP_FORGOT_SUCCESS.getMessage(), null);
    }

    @PostMapping("/resetPassword")
    public ApiResponse<?> resetPassword(@Valid @RequestBody ResetPasswordRequest resetPasswordRequest){
        authService.resetPassword(resetPasswordRequest);
        return ApiResponse.success(MessageCode.RESET_PASSWORD_SUCCESS.getMessage(), null);
    }

    @PostMapping("/changePassword")
    public ApiResponse<?> changePassword(@Valid @RequestBody ChangePasswordRequest changePasswordRequest){
        authService.changePassword(changePasswordRequest);
        return ApiResponse.success(MessageCode.CHANGE_PASSWORD_SUCCESS.getMessage(), null);
    }

    @PostMapping("/logout")
    public ApiResponse<?> logout(@CookieValue(name = "refresh_token", required = false) String refreshToken, HttpServletRequest request, HttpServletResponse response) {
        authService.logout(refreshToken);

        ResponseCookie refreshTokenCookie = ResponseCookie.from("refresh_token", "")
                .httpOnly(true)
                .path("/alas/auth")
                .maxAge(0)
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, refreshTokenCookie.toString());
        return ApiResponse.success(MessageCode.LOGIN_SUCCESS.getMessage(), null);
    }
}
