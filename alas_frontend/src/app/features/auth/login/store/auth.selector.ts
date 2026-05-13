import { createFeatureSelector, createSelector } from "@ngrx/store";
import { AuthState } from "./auth.reducer";

// 1. Lấy toàn bộ cái nhánh 'auth' từ Global Store
// 'auth' ở đây phải trùng tên với lúc tên đã đăng ký trong app.config.ts (provideStore({ auth: authReducer }))
export const selectAuthState = createFeatureSelector<AuthState>('auth');

// 2.
export const selectIsLoading = createSelector(
    selectAuthState,
    (state: AuthState) => state.isLoading
);

export const selectErrorMessage = createSelector(
    selectAuthState,
    (state: AuthState) => state.errorMessage
);

export const selectAuthUser = createSelector(
    selectAuthState,
    (state: AuthState) => state.user
);

export const selectIsInitialized = createSelector(
    selectAuthState,
    (state: AuthState) => state.initialized
);