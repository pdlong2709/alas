import { createAction, props } from '@ngrx/store';
import { ChangePasswordRequest } from '../../../models/change-password.model';

/**
 * ================= CHANGE PASSWORD
 */
export const changePassword = createAction(
  '[Change Password] Change Password',
  props<{ payload: ChangePasswordRequest }>()
);

export const changePasswordSuccess = createAction(
  '[Change Password] Change Password Success',
  props<{ message: string }>()
);

export const changePasswordFailure = createAction(
  '[Change Password] Change Password Failure',
  props<{ error: string }>()
);

/**
 * ================= RESET STATE
 */
export const resetChangePasswordState = createAction(
  '[Change Password] Reset State'
);
