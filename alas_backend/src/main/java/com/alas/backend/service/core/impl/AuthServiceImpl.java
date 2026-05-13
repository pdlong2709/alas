package com.alas.backend.service.core.impl;

import com.alas.backend.common.enums.AuthProvider;
import com.alas.backend.common.enums.UserRole;
import com.alas.backend.common.enums.UserStatus;
import com.alas.backend.dto.request.authRequest.*;
import com.alas.backend.dto.response.authResponse.AuthRes;
import com.alas.backend.dto.response.authResponse.GoogleLoginResponse;
import com.alas.backend.dto.response.authResponse.LoginResponse;
import com.alas.backend.dto.response.authResponse.RegisterResponse;
import com.alas.backend.exception.BusinessException;
import com.alas.backend.exception.ErrorCode;
import com.alas.backend.mapper.UserMapper;
import com.alas.backend.model.OtpVerification;
import com.alas.backend.model.RefreshToken;
import com.alas.backend.model.User;
import com.alas.backend.repository.OtpVerificationRepository;
import com.alas.backend.repository.RefreshTokenRepository;
import com.alas.backend.repository.UserRepository;
import com.alas.backend.config.security.JwtProvider;
import com.alas.backend.service.core.AuthService;
import com.alas.backend.service.core.EmailService;
import com.alas.backend.service.core.GoogleAuthService;
import com.alas.backend.utils.OtpUtil;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {
    private final UserRepository userRepository;
    private final JwtProvider jwtProvider;
    private final EmailService emailService;
    private final OtpVerificationRepository otpVerificationRepository;
    private final PasswordEncoder passwordEncoder;
    private final GoogleAuthService googleAuthService;
    private final RefreshTokenRepository refreshTokenRepository;

    @Value("${jwt.refreshExpiration}")
    private long jwtRefreshExpiration;

    @Override
    public AuthRes login(LoginRequest loginRequest, String ip, String device) {
        User user = userRepository.findByEmailOrPhone(loginRequest.getEmail(), loginRequest.getPhone());
        if (user == null) {
            throw new BusinessException(ErrorCode.USER_NOT_FOUND);
        }
        if (user.getStatus() == UserStatus.INACTIVE) {
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED);
        }
        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            throw new BusinessException(ErrorCode.INVALID_CREDENTIALS);
        }
        String token = jwtProvider.generateToken(user);
        RefreshToken refreshToken = createRefreshToken(user.getId(), ip, device);
        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        LoginResponse loginResponse = new LoginResponse();
        loginResponse.setAccessToken(token);

        System.out.println("LoginResponse: " + loginResponse);
        System.out.println("RefreshToken: " + refreshToken.getRefreshToken());

        AuthRes authRes = new AuthRes();
        authRes.setLoginResponse(loginResponse);
        authRes.setRefreshToken(refreshToken.getRefreshToken());
        return authRes;
    }

    @Override
    public AuthRes googleLogin(GoogleLoginRequest googleLoginRequest, String ip, String device) {
        GoogleLoginResponse googleLoginResponse = googleAuthService.verifyIdToken(googleLoginRequest.getIdToken());
        User user = userRepository
                .findByEmail(googleLoginResponse.getEmail())
                .orElseGet(() -> {
                    User newUser = new User();
                    newUser.setEmail(googleLoginResponse.getEmail());
                    newUser.setFullName(googleLoginResponse.getName());
                    newUser.setRole(UserRole.USER);
                    newUser.setStatus(UserStatus.ACTIVE);
                    newUser.setAuthProvider(AuthProvider.GOOGLE);
                    newUser.setCreatedAt(LocalDateTime.now());
                    userRepository.save(newUser);
                    return newUser;
                });
        String jwt = jwtProvider.generateToken(user);
        RefreshToken refreshToken = createRefreshToken(user.getId(), ip, device);
        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);
        LoginResponse loginResponse = new LoginResponse();
        loginResponse.setAccessToken(jwt);

        AuthRes authRes = new AuthRes();
        authRes.setLoginResponse(loginResponse);
        authRes.setRefreshToken(refreshToken.getRefreshToken());
        return authRes;
    }

    @Override
    public void register(RegisterRequest registerRequest) {
        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new BusinessException(ErrorCode.EMAIL_ALREADY_EXISTS);
        }
        if(registerRequest.getFullName() == null || registerRequest.getFullName().trim().isEmpty()) {
            throw new BusinessException(ErrorCode.BLANK_NAME);
        }
        if(registerRequest.getPassword() == null || registerRequest.getPassword().trim().isEmpty()) {
            throw new BusinessException(ErrorCode.BLANK_PASSWORD);
        }
        if(registerRequest.getRePassword() == null || registerRequest.getRePassword().trim().isEmpty()) {
            throw new BusinessException(ErrorCode.BLANK_REPASSWORD);
        }
        if(!registerRequest.getPassword().equals(registerRequest.getRePassword())) {
            throw new BusinessException(ErrorCode.PASSWORD_NOT_MATCH);
        }
        String otp = OtpUtil.generateOtp();
        OtpVerification otpEntity = new OtpVerification();
        otpEntity.setEmail(registerRequest.getEmail());
        otpEntity.setOtp(otp);
        otpEntity.setFullName(registerRequest.getFullName());
        otpEntity.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
        otpEntity.setExpiredAt(LocalDateTime.now().plusMinutes(5));
        otpVerificationRepository.save(otpEntity);
        emailService.sendOtpEmail(registerRequest.getEmail(), registerRequest.getFullName(), otp);
    }

    @Override
    public RegisterResponse verifyOtp(VerifyOtpRequest verifyOtpRequest) {
        OtpVerification otpVerification = otpVerificationRepository
                .findByEmailAndOtp(verifyOtpRequest.getEmail(), verifyOtpRequest.getOtp())
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_OTP));
        if(otpVerification.getExpiredAt().isBefore(LocalDateTime.now())) {
            throw new BusinessException(ErrorCode.OTP_EXPIRED);
        }
        User user = new User();
        user.setEmail(verifyOtpRequest.getEmail());
        user.setFullName(verifyOtpRequest.getFullName());
        user.setPassword(passwordEncoder.encode(verifyOtpRequest.getPassword()));
        user.setStatus(UserStatus.ACTIVE);
        user.setRole(UserRole.USER);
        user.setAuthProvider(AuthProvider.LOCAL);
        User savedUser = userRepository.save(user);
        otpVerificationRepository.delete(otpVerification);
        return UserMapper.toRegisterResponse(savedUser);
    }

    @Override
    public void forgotPassword(ForgotPasswordRequest forgotPasswordRequest) {
        User user = userRepository
                .findByEmail(forgotPasswordRequest.getEmail())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        String otp = OtpUtil.generateOtp();
        OtpVerification otpVerificAtion = new OtpVerification();
        otpVerificAtion.setEmail(forgotPasswordRequest.getEmail());
        otpVerificAtion.setOtp(otp);
        otpVerificAtion.setExpiredAt(LocalDateTime.now().plusMinutes(5));
        otpVerificationRepository.save(otpVerificAtion);
        emailService.sendOtpEmail(forgotPasswordRequest.getEmail(), user.getFullName(), otp);
    }

    @Override
    public void verifyOtpForgotPassword(VerifyOtpRequest verifyOtpRequest) {
        OtpVerification otpVerification = otpVerificationRepository
                .findByEmailAndOtp(verifyOtpRequest.getEmail(), verifyOtpRequest.getOtp())
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_OTP));
        if(otpVerification.getExpiredAt().isBefore(LocalDateTime.now())){
            throw new BusinessException(ErrorCode.OTP_EXPIRED);
        }
        otpVerificationRepository.delete(otpVerification);
    }

    @Override
    public void resetPassword(ResetPasswordRequest resetPasswordRequest) {
        if(resetPasswordRequest.getPassword().length() < 6){
            throw new BusinessException(ErrorCode.PASSWORD_TOO_SHORT);
        }
        if(!resetPasswordRequest.getRePassword().equals(resetPasswordRequest.getPassword())){
            throw new BusinessException(ErrorCode.PASSWORD_NOT_MATCH);
        }
        User user = userRepository
                .findByEmail(resetPasswordRequest.getEmail())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        user.setPassword(passwordEncoder.encode(resetPasswordRequest.getPassword()));
        userRepository.save(user);
    }

    @Override
    public void changePassword(ChangePasswordRequest changePasswordRequest) {
        User user = userRepository
                .findById(changePasswordRequest.getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        if(user.getAuthProvider().equals(AuthProvider.GOOGLE)){
            throw new BusinessException(ErrorCode.MUST_NOT_CHANGE_PASSWORD);
        }
        if(!passwordEncoder.matches(changePasswordRequest.getOldPassword(), user.getPassword())){
            throw new BusinessException(ErrorCode.INCORRECT_PASSWORD);
        }
        if(passwordEncoder.matches(changePasswordRequest.getNewPassword(), user.getPassword())){
            throw new BusinessException(ErrorCode.DUPLICATE_PASSWORD);
        }
        if(!changePasswordRequest.getNewPassword().equals(changePasswordRequest.getReNewPassword())){
            throw new BusinessException(ErrorCode.PASSWORD_NOT_MATCH);
        }
        if(changePasswordRequest.getNewPassword().length() < 6){
            throw new BusinessException(ErrorCode.PASSWORD_TOO_SHORT);
        }
        user.setPassword(passwordEncoder.encode(changePasswordRequest.getNewPassword()));
        userRepository.save(user);
    }

    @Override
    public RefreshToken createRefreshToken(Long userId, String ip, String device) {
        RefreshToken refreshToken = new RefreshToken();
        User user = userRepository
                .findById(userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));

        refreshToken.setUser(user);
        refreshToken.setExpiryDate(LocalDateTime.now().plus(jwtRefreshExpiration, ChronoUnit.MILLIS));
        refreshToken.setRefreshToken(UUID.randomUUID().toString());
        refreshToken.setFamilyId(UUID.randomUUID());
        refreshToken.setUsed(Boolean.FALSE);
        refreshToken.setIpAddress(ip);
        refreshToken.setDeviceInfo(device);
        refreshToken.setLastUsed(LocalDateTime.now());

        return refreshTokenRepository.save(refreshToken);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void deleteFamilyTokens(UUID familyId) {
        refreshTokenRepository.deleteAllByFamilyId(familyId);
    }


    // xoay vòng: cấp access token mới dựa trên refresh token
    // cần xử lý ip và device cùng 1 máy có thể thay đổi
    @Override
    public AuthRes processRefreshToken(String incomingTokenStr) {
        if(incomingTokenStr == null || incomingTokenStr.isEmpty()){
            throw new BusinessException(ErrorCode.EMPTY_REFRESH_TOKEN);
        }

        RefreshToken incomingToken = refreshTokenRepository
                .findByRefreshToken(incomingTokenStr)
                .orElseThrow(() -> new BusinessException(ErrorCode.REFRESH_TOKEN_NOT_FOUND));

        User user = userRepository.findById(incomingToken.getUser().getId())
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND));
        if (user == null) {
            throw new BusinessException(ErrorCode.USER_NOT_FOUND);
        }
        if (user.getStatus() == UserStatus.INACTIVE) {
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED);
        }

        if (incomingToken.isUsed()) {
            // Gọi method với transaction riêng
            deleteFamilyTokens(incomingToken.getFamilyId());
            throw new BusinessException(ErrorCode.REFRESH_TOKEN_REUSED);
        }

        // Kiểm tra hết hạn
        if (incomingToken.getExpiryDate().compareTo(LocalDateTime.now()) < 0) {
            refreshTokenRepository.delete(incomingToken);
            throw new BusinessException(ErrorCode.USER_NOT_FOUND); // token hết hạn => đăng nhập lại
        }

        // Rotation
        // Đánh dấu token cũ là đã dùng
        incomingToken.setUsed(true);
        refreshTokenRepository.save(incomingToken);

        // Tạo token con mới (Kế thừa FamilyId & Metadata)
        RefreshToken newRefreshToken = new RefreshToken();
        newRefreshToken.setUser(incomingToken.getUser());
        newRefreshToken.setRefreshToken(UUID.randomUUID().toString());
        newRefreshToken.setExpiryDate(LocalDateTime.now().plus(jwtRefreshExpiration, ChronoUnit.MILLIS));

        newRefreshToken.setFamilyId(incomingToken.getFamilyId()); // giữ family
        newRefreshToken.setUsed(false);

        newRefreshToken.setIpAddress(incomingToken.getIpAddress());
        newRefreshToken.setDeviceInfo(incomingToken.getDeviceInfo());
        newRefreshToken.setLastUsed(LocalDateTime.now());

        refreshTokenRepository.save(newRefreshToken);
        String token = jwtProvider.generateToken(user);
        LoginResponse loginResponse = new LoginResponse();
        loginResponse.setAccessToken(token);

        AuthRes refreshResponse = new AuthRes();
        refreshResponse.setRefreshToken(newRefreshToken.getRefreshToken());
        refreshResponse.setLoginResponse(loginResponse);

        return refreshResponse;
    }

    @Override
    public void logout(String incomingRefreshTokenStr) {
        if(incomingRefreshTokenStr == null|| incomingRefreshTokenStr.isEmpty()){
            return;
        }

        Optional<RefreshToken> refreshToken = refreshTokenRepository.findByRefreshToken(incomingRefreshTokenStr);
        if(refreshToken.isPresent()){
            refreshTokenRepository.delete(refreshToken.get());
        }
    }
}
