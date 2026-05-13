import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ForgotPasswordState } from './forgot-password.reducer';

export const selectForgotPasswordState =
  createFeatureSelector<ForgotPasswordState>('forgotPassword');

export const selectIsLoading = createSelector(
  selectForgotPasswordState,
  (state) => state.isLoading
);

export const selectErrorMessage = createSelector(
  selectForgotPasswordState,
  (state) => state.errorMessage
);

export const selectIsOtpVerifySection = createSelector(
  selectForgotPasswordState,
  (state) => state.isOtpVerifySection
);

export const selectVerifyOtpState = createSelector(
  selectForgotPasswordState,
  (state) => state.verifyOtpState
);
