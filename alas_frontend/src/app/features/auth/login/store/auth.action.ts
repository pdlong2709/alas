import { createAction, props } from "@ngrx/store";
import { loginResponse } from "../../../../core/auth/auth.model";
import { UserProfile } from "../../../../shared/models/user-profile.model";
import { UserDetailResponse } from "@features/models/user.model";

export const login = createAction(
    '[Auth] Login',
    props<{ email: string, password: string, rememberMe: boolean }>()
);

export const loginGoogle = createAction(
    '[Auth] Login with Google',
    props<{ idToken: string }>()
);

export const loginSuccess = createAction(
    "[Auth] Login Success",
    props<{ loginResponse: loginResponse, rememberMe: boolean }>()
);

export const loginFailure = createAction(
    "[Auth] Login Failure",
    props<{ error: string }>()
);

export const loginGoogleFailure = createAction(
    '[Auth] Login with Google Failure',
    props<{ error: string }>()
);

export const logout = createAction(
    "[Auth] Logout"
);

export const loginSuccessWithProfile = createAction(
  '[Auth] Login Success With Profile',
  props<{ user: UserDetailResponse; loginResponse: loginResponse, rememberMe: boolean }>()
);

// Action để khởi tạo lại trạng thái authentication khi ứng dụng được tải lại (reload, F5)
export const initAuth = createAction(
    "[Auth] Init Auth"
);

export const initAuthSuccess = createAction(
    "[Auth] Init Auth Success",
    props<{ user: UserDetailResponse }>()
);

export const initAuthFailure = createAction(
    "[Auth] Init Auth Failure"
);