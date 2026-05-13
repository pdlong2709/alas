import { createReducer, on } from '@ngrx/store';
import * as ChangePasswordActions from './change-password.action';

export interface ChangePasswordState {
  isLoading: boolean;
  errorMessage: string | null;
  successMessage: string | null;
}

const initialState: ChangePasswordState = {
  isLoading: false,
  errorMessage: null,
  successMessage: null,
};

export const changePasswordReducer = createReducer(
  initialState,

  on(ChangePasswordActions.changePassword, (state) => ({
    ...state,
    isLoading: true,
    errorMessage: null,
    successMessage: null,
  })),

  on(ChangePasswordActions.changePasswordSuccess, (state, { message }) => ({
    ...state,
    isLoading: false,
    successMessage: message,
    errorMessage: null,
  })),

  on(ChangePasswordActions.changePasswordFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    errorMessage: error,
    successMessage: null,
  })),

  on(ChangePasswordActions.resetChangePasswordState, () => initialState)
);

