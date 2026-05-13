import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ChangePasswordState } from './change-password.reducer';

export const selectChangePasswordState = createFeatureSelector<ChangePasswordState>(
  'changePassword'
);

export const selectIsLoading = createSelector(
  selectChangePasswordState,
  (state: ChangePasswordState) => state.isLoading
);

export const selectErrorMessage = createSelector(
  selectChangePasswordState,
  (state: ChangePasswordState) => state.errorMessage
);

export const selectSuccessMessage = createSelector(
  selectChangePasswordState,
  (state: ChangePasswordState) => state.successMessage
);
