import { ExpertDetailRequest, ExpertDetailResponse, UserDetailRequest, UserDetailResponse } from "@features/models/user.model";
import { createAction, props } from "@ngrx/store";
import { Notification } from '@features/models/notification.model';

// bỏ action trên vì đã có select selectAuthUser (app init gọi profile rồi ) trong auth.selector.ts để lấy thông tin user từ auth state rồi, không cần phải gọi API riêng nữa, tránh thừa thãi

// get
export const getExpertDetail = createAction(
    '[Profile] Get Expert Detail'
);

export const getExpertDetailSuccess = createAction(
    '[Profile] Get Expert Detail Success',
    props<{ expertDetail: ExpertDetailResponse }>()
);

export const getExpertDetailFailure = createAction(
    '[Profile] Get Expert Detail Failure',
    props<{ error: string }>()
);

// update user detail
export const updateUserDetail = createAction(
    '[Profile] Update User Detail',
    props<{ payload: UserDetailRequest, avatar?: File }>()
);

export const updateUserDetailSuccess = createAction(
    '[Profile] Update User Detail Success',
    props<{ userDetail: UserDetailResponse }>()
);

export const updateUserDetailFailure = createAction(
    '[Profile] Update User Detail Failure',
    props<{ error: string }>()
);

// update expert detail
export const updateExpertDetail = createAction(
    '[Profile] Update Expert Detail',
    props<{ payload: ExpertDetailRequest }>()
);

export const updateExpertDetailSuccess = createAction(
    '[Profile] Update Expert Detail Success',
    props<{ expertDetail: ExpertDetailResponse }>()
);

export const updateExpertDetailFailure = createAction(
    '[Profile] Update Expert Detail Failure',
    props<{ error: string }>()
);


export const loadRecentNotifications = createAction(
    '[Profile] Load Recent Notifications',
    props<{ payload: { userId: number } }>()
);

export const loadRecentNotificationsSuccess = createAction(
    '[Profile] Load Recent Notifications Success',
    props<{ notifications: Notification[] | null }>()
);

export const loadRecentNotificationsFailure = createAction(
    '[Profile] Load Recent Notifications Failure',
    props<{ error: string }>()
);