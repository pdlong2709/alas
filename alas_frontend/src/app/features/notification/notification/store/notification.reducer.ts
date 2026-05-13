import { createReducer, on } from '@ngrx/store';
import * as NotificationActions from './notification.action';
import {
  Notification,
  NotificationCount,
} from '@features/models/notification.model';
import { PageInfo } from '@shared/models/api-response.model';

export interface NotificationState {
  loading: boolean;
  filterLoading: boolean;
  detailLoading: boolean;
  error: string | null;
  notifications: Notification[] | null;
  notificationCounts: NotificationCount | null;
  pageInfo: PageInfo | undefined;
  selectedNotification: Notification | null;
  topNotifications: Notification[] | null;
  unreadCount: number;
  filters: {
    keyword: string | null;
    isRead: boolean | null;
    createdFrom: string | null;
    createdTo: string | null;
  };
}

export const initialNotificationState: NotificationState = {
  loading: false,
  filterLoading: false,
  detailLoading: false,
  error: null,
  notifications: null,
  notificationCounts: null,
  pageInfo: undefined,
  selectedNotification: null,
  topNotifications: null,
  unreadCount: 0,
  filters: {
    keyword: null,
    isRead: null,
    createdFrom: null,
    createdTo: null,
  },
};

export const notificationReducer = createReducer(
  initialNotificationState,

  // Get All Notifications
  on(NotificationActions.getAllNotificationsByUser, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(
    NotificationActions.getAllNotificationsByUserSuccess,
    (state, { notifications, pageInfo }) => ({
      ...state,
      loading: false,
      notifications: notifications,
      pageInfo: pageInfo,
    }),
  ),
  on(
    NotificationActions.getAllNotificationsByUserFailure,
    (state, { error }) => ({
      ...state,
      loading: false,
      error: error,
      notifications: null,
      pageInfo: undefined,
    }),
  ),

  // Count Notifications
  on(NotificationActions.countNotificationByUser, (state) => ({
    ...state,
    error: null,
  })),
  on(
    NotificationActions.countNotificationByUserSuccess,
    (state, { counts }) => ({
      ...state,
      notificationCounts: counts,
      unreadCount: counts?.totalUnreadNotifications || 0,
    }),
  ),
  on(
    NotificationActions.countNotificationByUserFailure,
    (state, { error }) => ({
      ...state,
      error: error,
      notificationCounts: null,
      unreadCount: 0,
    }),
  ),

  // Filter Notifications
  on(NotificationActions.filterNotifications, (state, { payload }) => ({
    ...state,
    filterLoading: true,
    error: null,
    filters: {
      keyword: payload.keyword || null,
      isRead: payload.isRead ?? null,
      createdFrom: payload.createdFrom || null,
      createdTo: payload.createdTo || null,
    },
  })),
  on(
    NotificationActions.filterNotificationsSuccess,
    (state, { notifications, pageInfo }) => ({
      ...state,
      filterLoading: false,
      notifications: notifications,
      pageInfo: pageInfo || undefined,
    }),
  ),
  on(NotificationActions.filterNotificationsFailure, (state, { error }) => ({
    ...state,
    filterLoading: false,
    error: error,
    notifications: null,
    pageInfo: undefined,
  })),

  // Clear Filters
  on(NotificationActions.clearFilters, (state) => ({
    ...state,
    filters: {
      keyword: null,
      isRead: null,
      createdFrom: null,
      createdTo: null,
    },
  })),

  // Get Notification Detail
  on(NotificationActions.getNotificationDetail, (state) => ({
    ...state,
    detailLoading: true,
    error: null,
  })),
  on(
    NotificationActions.getNotificationDetailSuccess,
    (state, { notification }) => ({
      ...state,
      detailLoading: false,
      selectedNotification: notification,
    }),
  ),
  on(NotificationActions.getNotificationDetailFailure, (state, { error }) => ({
    ...state,
    detailLoading: false,
    error: error,
    selectedNotification: null,
  })),

  // Get Top 5 Newest Notifications
  on(NotificationActions.getTop5NewestNotifications, (state) => ({
    ...state,
    error: null,
  })),
  on(
    NotificationActions.getTop5NewestNotificationsSuccess,
    (state, { topNotifications }) => ({
      ...state,
      topNotifications: topNotifications,
    }),
  ),
  on(
    NotificationActions.getTop5NewestNotificationsFailure,
    (state, { error }) => ({
      ...state,
      error: error,
      topNotifications: null,
    }),
  ),

  // Mark as read from header success (FIX: update unreadCount and notification lists)
  on(
    NotificationActions.markAsReadFromHeaderSuccess,
    (state, { notificationId }) => ({
      ...state,
      unreadCount: Math.max(0, state.unreadCount - 1),
      topNotifications: state.topNotifications
        ? state.topNotifications.map((notif) =>
            notif.id === notificationId
              ? { ...notif, isRead: true, readAt: new Date().toISOString() }
              : notif,
          )
        : null,
      notifications: state.notifications
        ? state.notifications.map((notif) =>
            notif.id === notificationId
              ? { ...notif, isRead: true, readAt: new Date().toISOString() }
              : notif,
          )
        : null,
      notificationCounts: state.notificationCounts
        ? {
            ...state.notificationCounts,
            totalUnreadNotifications: Math.max(
              0,
              (state.notificationCounts.totalUnreadNotifications || 0) - 1,
            ),
          }
        : null,
    }),
  ),

  // Mark as read from header failure
  on(NotificationActions.markAsReadFromHeaderFailure, (state, { error }) => ({
    ...state,
    error: error,
  })),

  // Mark All as Read
  on(NotificationActions.markAllAsRead, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(NotificationActions.markAllAsReadSuccess, (state) => ({
    ...state,
    loading: false,
    unreadCount: 0,
    notifications: state.notifications
      ? state.notifications.map((notif) => ({
          ...notif,
          isRead: true,
          readAt: new Date().toISOString(),
        }))
      : null,
    topNotifications: state.topNotifications
      ? state.topNotifications.map((notif) => ({
          ...notif,
          isRead: true,
          readAt: new Date().toISOString(),
        }))
      : null,
    notificationCounts: state.notificationCounts
      ? {
          ...state.notificationCounts,
          totalUnreadNotifications: 0,
        }
      : null,
  })),
  on(NotificationActions.markAllAsReadFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error: error,
  })),
);
