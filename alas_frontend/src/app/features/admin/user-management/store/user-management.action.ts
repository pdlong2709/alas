import { createAction, props } from "@ngrx/store";
import { ExpertDetailResponse, FilterUserRequest, UserBanRequest, UserDetailResponse, UserStatisticResponse, UserUnbanRequest } from "@features/models/user.model";
import { PageInfo } from "@shared/models/api-response.model";
import e from "express";

// ============ Filter Users ============
export const filterUsers = createAction(
    '[User Management] Filter Users',
    props<{payload: FilterUserRequest}>()
);

export const filterUsersSuccess = createAction(
    '[User Management] Filter Users Success',
    props<{users: UserDetailResponse[], pageInfo: PageInfo}>()
);

export const filterUsersFailure = createAction(
    '[User Management] Filter Users Failure',
    props<{error: string}>()
);

// ============ Get User Statistics ============
export const getUserStatistics = createAction(
    '[User Management] Get User Statistics'
);

export const getUserStatisticsSuccess = createAction(
    '[User Management] Get User Statistics Success',
    props<{statistics: UserStatisticResponse | null}>()
);

export const getUserStatisticsFailure = createAction(
    '[User Management] Get User Statistics Failure',
    props<{error: string}>()
);

// ============ Ban User ============
export const banUser = createAction(
    '[User Management] Ban User',
    props<{payload: UserBanRequest}>()
);

export const banUserSuccess = createAction(
    '[User Management] Ban User Success',
    props<{userId: number, banReason: string}>()
);

export const banUserFailure = createAction(
    '[User Management] Ban User Failure',
    props<{error: string}>()
);

// ============ Unban User ============
export const unbanUser = createAction(
    '[User Management] Unban User',
    props<{payload: UserUnbanRequest}>()
);

export const unbanUserSuccess = createAction(
    '[User Management] Unban User Success',
    props<{userId: number, unBanReason: string}>()
);

export const unbanUserFailure = createAction(
    '[User Management] Unban User Failure',
    props<{error: string}>()
);

// ============ Get Expert Detail ============
export const getExpertDetail = createAction(
    '[User Management] Get Expert Detail',
    props<{userId: number}>()
);

export const getExpertDetailSuccess = createAction(
    '[User Management] Get Expert Detail Success',
    props<{expertDetail: ExpertDetailResponse | null}>()
);

export const getExpertDetailFailure = createAction(
    '[User Management] Get Expert Detail Failure',
    props<{error: string}>()
);
