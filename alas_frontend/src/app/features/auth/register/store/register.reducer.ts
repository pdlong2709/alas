import { createReducer, on } from "@ngrx/store";
import { RegisterResponse } from "../../../models/register.model";
import * as RegisterActions from "./register.action";

export interface registerState {
    registerResponse: RegisterResponse | null,
    errorMessage: string | null,
    isLoading: boolean,
    isOtpVerifySection: boolean, // dùng để chuyển giữa 2 section register và verify OTP
    verifyOtpState?: boolean // trạng thái verify OTP thành công hay chưa
}

export const initialState: registerState = {
    registerResponse: null,
    errorMessage: null,
    isLoading: false,
    isOtpVerifySection: false,
    verifyOtpState: false
}

export const registerReducer = createReducer(
    initialState,
    // Handle register action
    on(RegisterActions.register, (state) => ({
        ...initialState,
        isLoading: true,
    })),
    on(RegisterActions.registerSuccess, (state, { message }) => ({
        ...state,
        errorMessage: null,
        isLoading: false,
        isOtpVerifySection: true,
        verifyOtpState: false
    })),
    on(RegisterActions.registerFailure, (state, { error }) => ({
        ...state,
        errorMessage: error,
        isLoading: false,
        verifyOtpState: false
    })),
    // Handle verify OTP action
    on(RegisterActions.verifyOtp, (state) => ({
        ...state,
        isLoading: true,
    })),
    on(RegisterActions.verifyOtpSuccess, (state, { response }) => ({
        ...state,
        registerResponse: response,
        errorMessage: null,
        isLoading: false,
        verifyOtpState: true
    })),
    on(RegisterActions.verifyOtpFailure, (state, { error }) => ({
        ...state,
        errorMessage: error,
        isLoading: false,
        verifyOtpState: false
    })),
    on(RegisterActions.resendOtp, (state) => ({
        ...state,
        isLoading: true,
        verifyOtpState: false
    })),
    on(RegisterActions.cancelRegistration, (state) => ({
        ...initialState
    })),
    // Handle set OTP verify section action - dùng để chuyển sang section verify OTP
    on(RegisterActions.setOtpVerifySection, (state, { isOtpVerifySection }) => ({
        ...state,
        isOtpVerifySection: isOtpVerifySection
    })),
    // Handle restore verify OTP state action - dùng để khôi phục trạng thái khi F5 (đưa về trạng thái đã verify OTP thành công hay chưa)
    on(RegisterActions.setVerifyOtpState, (state, { verifyOtpState }) => ({
        ...state,
        verifyOtpState: verifyOtpState
    }))
);