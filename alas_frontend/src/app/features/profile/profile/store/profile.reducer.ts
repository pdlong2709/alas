import { ExpertDetailResponse, UserDetailResponse } from "@features/models/user.model";
import { createReducer, on } from "@ngrx/store";
import * as ProfileActions from "./profile.action";
import { Notification } from '@features/models/notification.model';

export interface profileState {
    isLoading: boolean,
    error: string | null,
    userDetail: UserDetailResponse | null,
    expertDetail: ExpertDetailResponse | null,
    recentNotifications: Notification[] | null, 
    notificationsLoading: boolean,
}

export const initialProfileState: profileState = {
    isLoading: false,
    error: null,
    userDetail: null,
    expertDetail: null,
    recentNotifications: null,
    notificationsLoading: false,
}

export const profileReducer = createReducer(
    initialProfileState,
    on(ProfileActions.getExpertDetail, (state) => ({
        ...state,
        isLoading: true
    })),
    on(ProfileActions.getExpertDetailSuccess, (state, { expertDetail }) => ({
        ...state,
        isLoading: false,
        expertDetail: expertDetail,
        error: null
    })),
    on(ProfileActions.getExpertDetailFailure, (state, { error }) => ({
        ...state,
        isLoading: false,
        error: error
    })),
    // update user detail
    on(ProfileActions.updateUserDetail, (state) => ({
        ...state,
        isLoading: true
    })),
    on(ProfileActions.updateUserDetailSuccess, (state, { userDetail }) => ({
        ...state,
        isLoading: false,
        userDetail: userDetail,
        error: null
    })),
    on(ProfileActions.updateUserDetailFailure, (state, { error }) => ({
        ...state,
        isLoading: false,
        error: error
    })),
    // update expert detail
    on(ProfileActions.updateExpertDetail, (state) => ({
        ...state,
        isLoading: true
    })),
    on(ProfileActions.updateExpertDetailSuccess, (state, { expertDetail }) => ({
        ...state,
        isLoading: false,
        expertDetail: expertDetail,
        error: null
    })),
    on(ProfileActions.updateExpertDetailFailure, (state, { error }) => ({
        ...state,
        isLoading: false,
        error: error
    })),
    on(ProfileActions.loadRecentNotifications, (state) => ({
        ...state,
        notificationsLoading: true,
        error: null
    })),
    on(ProfileActions.loadRecentNotificationsSuccess, (state, { notifications }) => ({
        ...state,
        notificationsLoading: false,
        recentNotifications: notifications
    })),
    on(ProfileActions.loadRecentNotificationsFailure, (state, { error }) => ({
        ...state,
        notificationsLoading: false,
        error: error,
        recentNotifications: null
    })),
);