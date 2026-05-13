import { createReducer, on } from '@ngrx/store';
import * as ForgotPasswordActions from './forgot-password.action';

export interface ForgotPasswordState {
  errorMessage: string | null;
  isLoading: boolean;

  // UI flow
  isOtpVerifySection: boolean;
  verifyOtpState: boolean;
}

export const initialState: ForgotPasswordState = {
  errorMessage: null,
  isLoading: false,
  isOtpVerifySection: false,
  verifyOtpState: false,
};

export const forgotPasswordReducer = createReducer(
  initialState,

  /**
   * ============ REQUEST OTP
   */
  on(ForgotPasswordActions.requestForgotPasswordOtp, (state) => ({
    ...state,
    isLoading: true,
    errorMessage: null,
  })),

  on(
    ForgotPasswordActions.requestForgotPasswordOtpSuccess,
    (state) => ({
      ...state,
      isLoading: false,
      errorMessage: null,
      isOtpVerifySection: true,
      verifyOtpState: false,
    })
  ),

  on(
    ForgotPasswordActions.requestForgotPasswordOtpFailure,
    (state, { error }) => ({
      ...state,
      isLoading: false,
      errorMessage: error,
    })
  ),

  /**
   * ============ VERIFY OTP
   */
  on(ForgotPasswordActions.verifyForgotPasswordOtp, (state) => ({
    ...state,
    isLoading: true,
    errorMessage: null,
  })),

  on(
    ForgotPasswordActions.verifyForgotPasswordOtpSuccess,
    (state) => ({
      ...state,
      isLoading: false,
      errorMessage: null,
      verifyOtpState: true,
    })
  ),

  on(
    ForgotPasswordActions.verifyForgotPasswordOtpFailure,
    (state, { error }) => ({
      ...state,
      isLoading: false,
      errorMessage: error,
      verifyOtpState: false,
    })
  ),

  /**
   * ============ RESEND OTP
   */
  on(ForgotPasswordActions.resendForgotPasswordOtp, (state) => ({
    ...state,
    isLoading: true,
    errorMessage: null,
  })),

  /**
   * ============ RESET PASSWORD
   */
  on(ForgotPasswordActions.resetPassword, (state) => ({
    ...state,
    isLoading: true,
    errorMessage: null,
  })),

  on(
    ForgotPasswordActions.resetPasswordSuccess,
    (state) => ({
      ...state,
      isLoading: false,
      errorMessage: null,
    })
  ),

  on(
    ForgotPasswordActions.resetPasswordFailure,
    (state, { error }) => ({
      ...state,
      isLoading: false,
      errorMessage: error,
    })
  ),

  /**
   * ============ CANCEL FLOW
   */
  on(ForgotPasswordActions.cancelForgotPasswordFlow, () => ({
    ...initialState,
  })),

  /**
   * ============ UI STATES
   */
  on(
    ForgotPasswordActions.setOtpVerifySection,
    (state, { isOtpVerifySection }) => ({
      ...state,
      isOtpVerifySection,
    })
  ),

  on(
    ForgotPasswordActions.setVerifyOtpState,
    (state, { verifyOtpState }) => ({
      ...state,
      verifyOtpState,
    })
  ),
  on(ForgotPasswordActions.resetForgotPasswordState, () => initialState),

);
