import { createAction, props } from '@ngrx/store';
import {
  Notification,
  NotificationCount,
  GetNotificationsByUserRequest,
  FilterNotificationRequest,
  NotificationDetailRequest,
  CountNotificationByUserRequest,
} from '@features/models/notification.model';
import { PageInfo } from '@shared/models/api-response.model';

// Get All Notifications
export const getAllNotificationsByUser = createAction(
  '[Notification] Get All Notifications By User',
  props<{ payload: GetNotificationsByUserRequest }>(),
);

export const getAllNotificationsByUserSuccess = createAction(
  '[Notification] Get All Notifications By User Success',
  props<{ notifications: Notification[] | null; pageInfo: PageInfo }>(),
);

export const getAllNotificationsByUserFailure = createAction(
  '[Notification] Get All Notifications By User Failure',
  props<{ error: string }>(),
);

// Count Notifications
export const countNotificationByUser = createAction(
  '[Notification] Count Notification By User',
  props<{ payload: CountNotificationByUserRequest }>(),
);

export const countNotificationByUserSuccess = createAction(
  '[Notification] Count Notification By User Success',
  props<{ counts: NotificationCount | null }>(),
);

export const countNotificationByUserFailure = createAction(
  '[Notification] Count Notification By User Failure',
  props<{ error: string }>(),
);

// Filter Notifications
export const filterNotifications = createAction(
  '[Notification] Filter Notifications',
  props<{ payload: FilterNotificationRequest }>(),
);

export const filterNotificationsSuccess = createAction(
  '[Notification] Filter Notifications Success',
  props<{ notifications: Notification[] | null; pageInfo: PageInfo | null }>(),
);

export const filterNotificationsFailure = createAction(
  '[Notification] Filter Notifications Failure',
  props<{ error: string }>(),
);

export const clearFilters = createAction('[Notification] Clear Filters');

// Get Notification Detail
export const getNotificationDetail = createAction(
  '[Notification] Get Notification Detail',
  props<{ payload: NotificationDetailRequest }>(),
);

export const getNotificationDetailSuccess = createAction(
  '[Notification] Get Notification Detail Success',
  props<{ notification: Notification | null }>(),
);

export const getNotificationDetailFailure = createAction(
  '[Notification] Get Notification Detail Failure',
  props<{ error: string }>(),
);

export const markAllAsRead = createAction(
  '[Notification] Mark All As Read',
  props<{ payload: { userId: number } }>(),
);

export const getTop5NewestNotifications = createAction(
  '[Notification] Get Top 5 Newest Notifications',
  props<{ payload: { userId: number } }>(),
);

export const getTop5NewestNotificationsSuccess = createAction(
  '[Notification] Get Top 5 Newest Notifications Success',
  props<{ topNotifications: Notification[] | null }>(),
);

export const getTop5NewestNotificationsFailure = createAction(
  '[Notification] Get Top 5 Newest Notifications Failure',
  props<{ error: string }>(),
);

// Mark as read from header (FIX: added failure action)
export const markAsReadFromHeader = createAction(
  '[Notification] Mark As Read From Header',
  props<{ payload: { userId: number; notificationId: number } }>(),
);

export const markAsReadFromHeaderSuccess = createAction(
  '[Notification] Mark As Read From Header Success',
  props<{ notificationId: number }>(),
);

export const markAsReadFromHeaderFailure = createAction(
  '[Notification] Mark As Read From Header Failure',
  props<{ error: string }>(),
);

export const markAllAsReadSuccess = createAction(
  '[Notification] Mark All As Read Success',
);

export const markAllAsReadFailure = createAction(
  '[Notification] Mark All As Read Failure',
  props<{ error: string }>(),
);

export const clearNotificationState = createAction(
  '[Notification] Clear State',
);
