import { createFeatureSelector, createSelector } from "@ngrx/store";
import { profileState } from "./profile.reducer";
import { state } from "@angular/animations";

export const selectProfileState = createFeatureSelector<profileState>('profile');

export const selectIsLoading = createSelector(
    selectProfileState,
    (state: profileState) => state.isLoading
);

export const selectError = createSelector(
    selectProfileState,
    (state: profileState) => state.error
);

export const selectUserDetail = createSelector(
    selectProfileState,
    (state: profileState) => state.userDetail
);

export const selectExpertDetail = createSelector(
    selectProfileState,
    (state: profileState) => state.expertDetail
);

export const selectRecentNotifications = createSelector(
    selectProfileState,
    (state: profileState) => state.recentNotifications
);

export const selectNotificationsLoading = createSelector(
    selectProfileState,
    (state: profileState) => state.notificationsLoading
);