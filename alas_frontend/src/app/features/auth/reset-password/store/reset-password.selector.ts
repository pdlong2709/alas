import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ResetPasswordState } from './reset-password.reducer';

export const selectResetPasswordState = createFeatureSelector<ResetPasswordState>(
  'resetPassword'
);

export const selectIsLoading = createSelector(
  selectResetPasswordState,
  (state: ResetPasswordState) => state.isLoading
);

export const selectErrorMessage = createSelector(
  selectResetPasswordState,
  (state: ResetPasswordState) => state.errorMessage
);

export const selectSuccessMessage = createSelector(
  selectResetPasswordState,
  (state: ResetPasswordState) => state.successMessage
);
