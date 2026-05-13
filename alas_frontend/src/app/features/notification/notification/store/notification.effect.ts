import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, exhaustMap, map, of, tap, withLatestFrom } from 'rxjs';
import * as NotificationActions from './notification.action';
import { NotificationService } from '@features/notification/services/notification.service';
import { ToastService } from '@shared/components/toast/toast.service';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';
import { PageInfo } from '@shared/models/api-response.model';
import { Router } from '@angular/router';

@Injectable()
export class NotificationEffects {
  private actions$ = inject(Actions);
  private notificationService = inject(NotificationService);
  private toastService = inject(ToastService);
  private store = inject(Store);
  private router = inject(Router);

  // Get All Notifications
  getAllNotificationsByUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NotificationActions.getAllNotificationsByUser),
      exhaustMap((action) =>
        this.notificationService.getAllNotificationsByUser(action.payload).pipe(
          map((response) => {
            const responseData = response.data;
            const notifications = responseData?.content;
            const pageInfo: PageInfo = {
              totalElements: responseData?.totalElements || 0,
              totalPages: responseData?.totalPages || 0,
              size: responseData?.size || 0,
              number: responseData?.number || 0,
              first: responseData?.first || false,
              last: responseData?.last || false,
              numberOfElements: responseData?.numberOfElements || 0,
              empty: responseData?.empty || false,
            };
            return NotificationActions.getAllNotificationsByUserSuccess({
              notifications: notifications || null,
              pageInfo,
            });
          }),
          catchError((error) => {
            const errorResponse = error.error;
            return of(
              NotificationActions.getAllNotificationsByUserFailure({
                error:
                  errorResponse?.message || 'Lấy danh sách thông báo thất bại',
              }),
            );
          }),
        ),
      ),
    ),
  );

  // Count Notifications
  countNotificationByUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NotificationActions.countNotificationByUser),
      exhaustMap((action) =>
        this.notificationService.countNotificationByUser(action.payload).pipe(
          map((response) =>
            NotificationActions.countNotificationByUserSuccess({
              counts: response.data || null,
            }),
          ),
          catchError((error) => {
            const errorResponse = error.error;
            return of(
              NotificationActions.countNotificationByUserFailure({
                error: errorResponse?.message || 'Đếm thông báo thất bại',
              }),
            );
          }),
        ),
      ),
    ),
  );

  // Filter Notifications
  filterNotifications$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NotificationActions.filterNotifications),
      exhaustMap((action) =>
        this.notificationService.filterNotifications(action.payload).pipe(
          map((response) => {
            const responseData = response.data;
            const notifications = responseData?.content;
            const pageInfo: PageInfo = {
              totalElements: responseData?.totalElements || 0,
              totalPages: responseData?.totalPages || 0,
              size: responseData?.size || 0,
              number: responseData?.number || 0,
              first: responseData?.first || false,
              last: responseData?.last || false,
              numberOfElements: responseData?.numberOfElements || 0,
              empty: responseData?.empty || false,
            };
            return NotificationActions.filterNotificationsSuccess({
              notifications: notifications || null,
              pageInfo,
            });
          }),
          catchError((error) => {
            const errorResponse = error.error;
            return of(
              NotificationActions.filterNotificationsFailure({
                error: errorResponse?.message || 'Lọc thông báo thất bại',
              }),
            );
          }),
        ),
      ),
    ),
  );

  // Get Notification Detail
  getNotificationDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NotificationActions.getNotificationDetail),
      exhaustMap((action) =>
        this.notificationService.getNotificationDetail(action.payload).pipe(
          map((response) => {
            return NotificationActions.getNotificationDetailSuccess({
              notification: response.data || null,
            });
          }),
          catchError((error) => {
            const errorResponse = error.error;
            return of(
              NotificationActions.getNotificationDetailFailure({
                error:
                  errorResponse?.message || 'Lấy chi tiết thông báo thất bại',
              }),
            );
          }),
        ),
      ),
    ),
  );

  // Filter Failure
  filterFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          NotificationActions.getAllNotificationsByUserFailure,
          NotificationActions.filterNotificationsFailure,
          NotificationActions.getNotificationDetailFailure,
        ),
        tap(({ error }) => this.toastService.show(error, 'error')),
      ),
    { dispatch: false },
  );

  // Get Top 5 Newest Notifications
  getTop5NewestNotifications$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NotificationActions.getTop5NewestNotifications),
      exhaustMap((action) =>
        this.notificationService
          .getTop5NewestNotificationsByUser(action.payload)
          .pipe(
            map((response) =>
              NotificationActions.getTop5NewestNotificationsSuccess({
                topNotifications: response.data || null,
              }),
            ),
            catchError((error) => {
              const errorResponse = error.error;
              return of(
                NotificationActions.getTop5NewestNotificationsFailure({
                  error:
                    errorResponse?.message || 'Lấy thông báo mới nhất thất bại',
                }),
              );
            }),
          ),
      ),
    ),
  );

  // Mark as read from header (FIX: with toast message from BE)
  markAsReadFromHeader$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NotificationActions.markAsReadFromHeader),
      exhaustMap((action) =>
        this.notificationService.markAsRead(action.payload).pipe(
          map((response) => {
            // Hiển thị toast message từ BE trả về
            const message =
              response.message || 'Đã đánh dấu thông báo là đã đọc';
            this.toastService.show(message, 'success');

            return NotificationActions.markAsReadFromHeaderSuccess({
              notificationId: action.payload.notificationId,
            });
          }),
          catchError((error) => {
            const errorResponse = error.error;
            return of(
              NotificationActions.markAsReadFromHeaderFailure({
                error: errorResponse?.message || 'Đánh dấu đã đọc thất bại',
              }),
            );
          }),
        ),
      ),
    ),
  );

  // Mark as read failure
  markAsReadFromHeaderFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(NotificationActions.markAsReadFromHeaderFailure),
        tap(({ error }) => this.toastService.show(error, 'error')),
      ),
    { dispatch: false },
  );

  // Mark all as read
  markAllAsRead$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NotificationActions.markAllAsRead),
      exhaustMap((action) =>
        this.notificationService.markAllAsRead(action.payload).pipe(
          map((response) => {
            const message =
              response.message || 'Đã đánh dấu tất cả thông báo là đã đọc';
            this.toastService.show(message, 'success');
            return NotificationActions.markAllAsReadSuccess();
          }),
          catchError((error) => {
            const errorResponse = error.error;
            return of(
              NotificationActions.markAllAsReadFailure({
                error:
                  errorResponse?.message || 'Đánh dấu tất cả đã đọc thất bại',
              }),
            );
          }),
        ),
      ),
    ),
  );
}
