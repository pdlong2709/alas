import { createFeatureSelector, createSelector } from "@ngrx/store";
import { NotificationState } from "./notification.reducer";

export const selectNotificationState = createFeatureSelector<NotificationState>('notification');

export const selectNotificationsLoading = createSelector(
    selectNotificationState,
    (state: NotificationState) => state.loading
);

export const selectFilterLoading = createSelector(
    selectNotificationState,
    (state: NotificationState) => state.filterLoading
);

export const selectDetailLoading = createSelector(
    selectNotificationState,
    (state: NotificationState) => state.detailLoading
);

export const selectIsLoading = createSelector(
    selectNotificationState,
    (state: NotificationState) => state.loading || state.filterLoading || state.detailLoading
);

export const selectError = createSelector(
    selectNotificationState,
    (state: NotificationState) => state.error
);

export const selectNotifications = createSelector(
    selectNotificationState,
    (state: NotificationState) => state.notifications
);

export const selectUnreadNotifications = createSelector(
    selectNotificationState,
    (state: NotificationState) => state.notifications?.filter(n => !n.isRead) || []
);

export const selectNotificationCounts = createSelector(
    selectNotificationState,
    (state: NotificationState) => state.notificationCounts
);

export const selectTotalUnread = createSelector(
    selectNotificationState,
    (state: NotificationState) => state.unreadCount
);

export const selectUnreadCount = selectTotalUnread;  

export const selectPageInfo = createSelector(
    selectNotificationState,
    (state: NotificationState) => state.pageInfo
);

export const selectSelectedNotification = createSelector(
    selectNotificationState,
    (state: NotificationState) => state.selectedNotification
);

export const selectFilters = createSelector(
    selectNotificationState,
    (state: NotificationState) => state.filters
);

export const selectHasActiveFilters = createSelector(
    selectFilters,
    (filters) => !!(filters.keyword || filters.isRead !== null || filters.createdFrom || filters.createdTo)
);

export const selectTopNotifications = createSelector(
    selectNotificationState,
    (state: NotificationState) => state.topNotifications
);

export const selectTopUnreadNotifications = createSelector(
    selectTopNotifications,
    (topNotifications) => topNotifications?.filter(n => !n.isRead) || []
);