import { createFeatureSelector, createSelector } from "@ngrx/store";
import { UserManagementState } from "./user-management.reducer";

export const selectUserMgmtState = createFeatureSelector<UserManagementState>('userMgmt');

export const selectUserMgmtLoading = createSelector(
    selectUserMgmtState,
    (state: UserManagementState) => state.isLoading
);

export const selectUserMgmtError = createSelector(
    selectUserMgmtState,
    (state: UserManagementState) => state.error
);

export const selectUsers = createSelector(
    selectUserMgmtState,
    (state: UserManagementState) => state.users
);

export const selectUserPageInfo = createSelector(
    selectUserMgmtState,
    (state: UserManagementState) => state.pageInfo
);

export const selectUserStatistics = createSelector(
    selectUserMgmtState,
    (state: UserManagementState) => state.userStatistics
);

export const selectUserStatisticsLoading = createSelector(
    selectUserMgmtState,
    (state: UserManagementState) => state.statisticsLoading
);

export const selectExpertDetail = createSelector(
    selectUserMgmtState,
    (state: UserManagementState) => state.expertDetail
);