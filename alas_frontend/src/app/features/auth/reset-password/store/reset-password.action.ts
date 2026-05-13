import { createAction, props } from '@ngrx/store';
import { ResetPasswordRequest } from '../../../models/forgot-password.model';

/**
 * ================= RESET PASSWORD
 */
export const resetPassword = createAction(
  '[Reset Password] Reset Password',
  props<{ payload: ResetPasswordRequest }>()
);

export const resetPasswordSuccess = createAction(
  '[Reset Password] Reset Password Success',
  props<{ message: string }>()
);

export const resetPasswordFailure = createAction(
  '[Reset Password] Reset Password Failure',
  props<{ error: string }>()
);

/**
 * ================= RESET STATE
 */
export const resetResetPasswordState = createAction(
  '[Reset Password] Reset State'
);
