import { createAction, props } from "@ngrx/store";
import {
    ForgotPasswordRequest,
    ResetPasswordRequest,
    VerifyOTPRequest
} from "../../../models/forgot-password.model";

/**
 * ================= REQUEST OTP BY EMAIL
 */
export const requestForgotPasswordOtp = createAction(
    "[Forgot Password] Request OTP",
    props<{ payload: ForgotPasswordRequest }>()
);

export const requestForgotPasswordOtpSuccess = createAction(
    "[Forgot Password] Request OTP Success",
    props<{ message: string }>()
);

export const requestForgotPasswordOtpFailure = createAction(
    "[Forgot Password] Request OTP Failure",
    props<{ error: string }>()
);

/**
 * ================= VERIFY OTP
 */
export const verifyForgotPasswordOtp = createAction(
    "[Forgot Password] Verify OTP",
    props<{ payload: VerifyOTPRequest }>()
);

export const verifyForgotPasswordOtpSuccess = createAction(
    "[Forgot Password] Verify OTP Success",
    props<{ message: string }>()
);


export const verifyForgotPasswordOtpFailure = createAction(
    "[Forgot Password] Verify OTP Failure",
    props<{ error: string }>()
);

/**
 * ================= RESET PASSWORD
 */
export const resetPassword = createAction(
    "[Forgot Password] Reset Password",
    props<{ payload: ResetPasswordRequest }>()
);

export const resetPasswordSuccess = createAction(
    "[Forgot Password] Reset Password Success",
    props<{ message: string }>()
);

export const resetPasswordFailure = createAction(
    "[Forgot Password] Reset Password Failure",
    props<{ error: string }>()
);

/**
 * ================= RESEND OTP
 */
export const resendForgotPasswordOtp = createAction(
    "[Forgot Password] Resend OTP",
    props<{ payload: ForgotPasswordRequest }>()
);

/**
 * ================= UI STATES
 */
export const setOtpVerifySection = createAction(
    "[Forgot Password] Set OTP Verify Section",
    props<{ isOtpVerifySection: boolean }>()
);

export const setVerifyOtpState = createAction(
    "[Forgot Password] Set Verify OTP State",
    props<{ verifyOtpState: boolean }>()
);

export const cancelForgotPasswordFlow = createAction(
    "[Forgot Password] Cancel Flow"
);

export const resetForgotPasswordState = createAction(
  "[Forgot Password] Reset State"
);
