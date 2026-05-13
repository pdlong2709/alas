import { createReducer, on } from '@ngrx/store';
import * as ResetPasswordActions from './reset-password.action';

export interface ResetPasswordState {
  isLoading: boolean;
  errorMessage: string | null;
  successMessage: string | null;
}

const initialState: ResetPasswordState = {
  isLoading: false,
  errorMessage: null,
  successMessage: null,
};

export const resetPasswordReducer = createReducer(
  initialState,

  // Reset Password
  on(ResetPasswordActions.resetPassword, (state) => ({
    ...state,
    isLoading: true,
    errorMessage: null,
    successMessage: null,
  })),

  on(ResetPasswordActions.resetPasswordSuccess, (state, { message }) => ({
    ...state,
    isLoading: false,
    successMessage: message,
    errorMessage: null,
  })),

  on(ResetPasswordActions.resetPasswordFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    errorMessage: error,
    successMessage: null,
  })),

  // Reset State
  on(ResetPasswordActions.resetResetPasswordState, () => initialState)
);
