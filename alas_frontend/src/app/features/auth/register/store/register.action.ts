import { createAction, props } from "@ngrx/store";
import { RegisterRequest, RegisterResponse, VerifyOTPRequest } from "../../../models/register.model";

export const register = createAction(
    '[Register] Register',
    props<{ payload: RegisterRequest }>()
);

export const registerSuccess = createAction(
    '[Register] Register Success',
    props<{ message: string, payload: RegisterRequest }>()
);

export const registerFailure = createAction(
    '[Register] Register Failure',
    props<{ error: string }>()
);

export const verifyOtp = createAction(
    '[Register] Verify OTP',
    props<{ payload: VerifyOTPRequest }>()
);

export const verifyOtpSuccess = createAction(
    '[Register] Verify OTP Success',
    props<{ response: RegisterResponse }>()
);

export const verifyOtpFailure = createAction(
    '[Register] Verify OTP Failure',
    props<{ error: string }>()
);

export const resendOtp = createAction(
    "[Register] Resend OTP",
    props<{ payload: RegisterRequest }>()
);

export const cancelRegistration = createAction(
    '[Register] Cancel Registration'
);

export const setOtpVerifySection = createAction(
    '[Register] Set OTP Verify Section',
    props<{ isOtpVerifySection: boolean }>()
);

export const setVerifyOtpState = createAction(
    '[Register] Set Verify OTP State',
    props<{ verifyOtpState: boolean }>()
);