package com.alas.backend.service.core;

public interface EmailService {
    void sendOtpEmail(String to, String fullName, String otp);
    void sendAccountCredentialsEmail(String email, String fullName, String password);
}
