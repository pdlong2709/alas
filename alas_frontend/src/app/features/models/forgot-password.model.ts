import e from "express";

export interface ForgotPasswordRequest {
    email: string;
}
export interface VerifyOTPRequest {
    email: string;
    otp: string;
}
export interface ResetPasswordRequest {
    email: string;
    password: string;
    rePassword: string;
}
