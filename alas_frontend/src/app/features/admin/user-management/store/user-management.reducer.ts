import { createReducer, on } from "@ngrx/store";
import { ExpertDetailResponse, UserDetailResponse, UserStatisticResponse } from "@features/models/user.model";
import * as UserMgmtActions from "./user-management.action";
import { PageInfo } from "@shared/models/api-response.model";
import { UserStatus } from "@shared/enums/user-status.enum";

export interface UserManagementState {
    users: UserDetailResponse[];
    expertDetail: ExpertDetailResponse | null;
    userStatistics: UserStatisticResponse | null;
    isLoading: boolean;
    statisticsLoading: boolean;
    banLoading: boolean;
    unBanLoading: boolean;
    error: string | null;
    pageInfo: PageInfo | undefined;
}

export const initialUserMgmtState: UserManagementState = {
    users: [],
    expertDetail: null,
    userStatistics: null,
    isLoading: false,
    statisticsLoading: false,
    banLoading: false,
    unBanLoading: false,
    error: null,
    pageInfo: undefined,
};

export const userMgmtReducer = createReducer(
    initialUserMgmtState,
    // ============ Filter Users ============
    on(UserMgmtActions.filterUsers, (state) => ({
        ...state,
        isLoading: true,
        error: null,
    })),
    on(UserMgmtActions.filterUsersSuccess, (state, {users, pageInfo}) => ({
        ...state,
        users: users,
        pageInfo: pageInfo,
        isLoading: false,
    })),
    on(UserMgmtActions.filterUsersFailure, (state, {error}) => ({
        ...state,
        users: [],
        isLoading: false,
        pageInfo: undefined,
        error: error,
    })),

    // ============ Get User Statistics ============
    on(UserMgmtActions.getUserStatistics, (state) => ({
        ...state,
        statisticsLoading: true,
        error: null,
    })),
    on(UserMgmtActions.getUserStatisticsSuccess, (state, {statistics}) => ({
        ...state,
        userStatistics: statistics,
        statisticsLoading: false,
    })),
    on(UserMgmtActions.getUserStatisticsFailure, (state, {error}) => ({
        ...state,
        statisticsLoading: false,
        userStatistics: null,
        error: error,
    })),

    // ============ Ban User ============
    on(UserMgmtActions.banUser, (state) => ({
        ...state,
        banLoading: true,
        error: null,
    })),
    on(UserMgmtActions.banUserSuccess, (state, {userId, banReason}) => ({
        ...state,
        users: state.users.map(user => user.id === userId ? {...user, status: UserStatus.INACTIVE, banReason: banReason} : user),
        banLoading: false,
    })),
    on(UserMgmtActions.banUserFailure, (state, {error}) => ({
        ...state,
        banLoading: false,
        error: error,
    })),

    // ============ Unban User ============
    on(UserMgmtActions.unbanUser, (state) => ({
        ...state,
        unBanLoading: true,
        error: null,
    })),
    on(UserMgmtActions.unbanUserSuccess, (state, {userId, unBanReason}) => ({
        ...state,
        users: state.users.map(user => user.id === userId ? {...user, status: UserStatus.ACTIVE, unbanReason: unBanReason} : user),
        unBanLoading: false,
    })),
    on(UserMgmtActions.unbanUserFailure, (state, {error}) => ({
        ...state,
        unBanLoading: false,
        error: error,
    })),

    // ============ Get Expert Detail ============
    on(UserMgmtActions.getExpertDetail, (state) => ({
        ...state,
        error: null,
    })),
    on(UserMgmtActions.getExpertDetailSuccess, (state, {expertDetail}) => ({
        ...state,
        expertDetail: expertDetail,
        isLoading: false,
    })),
    on(UserMgmtActions.getExpertDetailFailure, (state, {error}) => ({
        ...state,
        expertDetail: null,
        isLoading: false,
        error: error,
    }))
);
