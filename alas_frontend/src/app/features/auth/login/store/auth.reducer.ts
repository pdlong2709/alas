import { createReducer, on } from '@ngrx/store'
import { loginResponse } from '../../../../core/auth/auth.model'
import * as AuthActions from './auth.action'
import * as ProfileActions from '@features/profile/profile/store/profile.action';
import { UserProfile } from '../../../../shared/models/user-profile.model'
import { UserDetailResponse } from '@features/models/user.model';

// Định nghĩa State, nếu có thêm các thuộc tính khác (interface của response từ API) thì thêm vào đây
export interface AuthState {
    loginResponse: loginResponse | null,
    errorMessage: string | null,
    isLoading: boolean,
    user: UserDetailResponse | null,
    initialized: boolean
}

// Khởi tạo giá trị ban đầu cho State
export const initialState: AuthState = {
    loginResponse: null,
    errorMessage: null,
    isLoading: false,
    user: null,
    initialized: false
}

// Tạo reducer để xử lý các action liên quan đến authentication
export const authReducer = createReducer(
    initialState,
    // Xử lý action login
    on(AuthActions.login, (state) => ({
        ...state,
        isLoading: true,
    })),
    on(AuthActions.loginGoogle, (state) => ({
        ...state,
        isLoading: true,
    })),
    on(AuthActions.loginSuccess, (state, { loginResponse }) => ({
        ...state,
        loginResponse: loginResponse,
        errorMessage: null,
        isLoading: false
    })),
    on(AuthActions.loginFailure, (state, { error }) => ({
        ...state,
        errorMessage: error,
        isLoading: false
    })),
    on(AuthActions.logout, (state) => ({
        ...state,
        loginResponse: null,
        errorMessage: null,
        isLoading: false,
        user: null,
        initialized: true
    })),
    on(AuthActions.loginSuccessWithProfile, (state, { user }) => ({
        ...state,
        errorMessage: null,
        isLoading: false,
        user,
        initialized: true
    })),
    on(AuthActions.initAuth, (state) => ({
        ...state
    })),
    on(AuthActions.initAuthSuccess, (state, { user }) => ({
        ...state,
        user,
        initialized: true
    })),
    on(AuthActions.initAuthFailure, (state) => ({
        ...state,
        user: null,
        initialized: true
    })),
    // on(ProfileActions.updateUserDetailSuccess, (state, { userDetail }) => ({
    //     ...state,
    //     user: {
    //         ...state.user,
    //         fullName: userDetail.fullName,
    //         email: userDetail.email,
    //         phoneNumber: userDetail.phoneNumber,
    //         address: userDetail.address,
    //         dob: userDetail.dob,
    //         role: userDetail.role,
    //         status: userDetail.status,
    //         createdAt: userDetail.createdAt
    //     } as UserProfile
    // }))
);