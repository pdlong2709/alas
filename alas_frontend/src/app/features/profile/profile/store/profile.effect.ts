import { inject, Injectable } from '@angular/core';
import { ProfileService } from '@features/profile/services/profile.service';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ProfileActions from './profile.action';
import * as AuthActions from '@features/auth/login/store/auth.action';
import { catchError, exhaustMap, map, mergeMap, of } from 'rxjs';
import { NotificationService } from '@features/notification/services/notification.service';
import { Notification } from '@features/models/notification.model';

@Injectable()
export class ProfileEffects {
  private action$ = inject(Actions);
  private profileService = inject(ProfileService);
  private notificationService = inject(NotificationService);

  getExpertDetail$ = createEffect(() =>
    this.action$.pipe(
      ofType(ProfileActions.getExpertDetail),
      exhaustMap((action) =>
        this.profileService.getExpertDetail().pipe(
          map((response) => {
            const expertDetail = response.data;
            if (expertDetail) {
              return ProfileActions.getExpertDetailSuccess({
                expertDetail: expertDetail,
              });
            } else {
              return ProfileActions.getExpertDetailFailure({
                error: 'Không tìm thấy thông tin chuyên gia',
              });
            }
          }),
          catchError((error) => {
            const errorResponse = error.error;
            return of(
              ProfileActions.getExpertDetailFailure({
                error:
                  errorResponse?.message ||
                  'Không tìm thấy thông tin chuyên gia',
              }),
            );
          }),
        ),
      ),
    ),
  );

  updateUserDetail$ = createEffect(() =>
    this.action$.pipe(
      ofType(ProfileActions.updateUserDetail),
      exhaustMap((action) =>
        this.profileService
          .updateUserDetail(action.payload, action.avatar)
          .pipe(
            mergeMap((response) => {
              const userDetail = response.data;
              if (userDetail) {
                return [
                  ProfileActions.updateUserDetailSuccess({ userDetail }),
                  AuthActions.initAuthSuccess({ user: userDetail }),
                ];
              } else {
                return of(
                  ProfileActions.updateUserDetailFailure({
                    error: 'Cập nhật thông tin người dùng thất bại',
                  }),
                );
              }
            }),
            catchError((error) => {
              const errorResponse = error.error;
              return of(
                ProfileActions.updateUserDetailFailure({
                  error:
                    errorResponse?.message ||
                    'Cập nhật thông tin người dùng thất bại',
                }),
              );
            }),
          ),
      ),
    ),
  );

  updateExpertDetail$ = createEffect(() =>
    this.action$.pipe(
      ofType(ProfileActions.updateExpertDetail),
      exhaustMap((action) =>
        this.profileService.updateExpertDetail(action.payload).pipe(
          map((response) => {
            const expertDetail = response.data;
            if (expertDetail) {
              return ProfileActions.updateExpertDetailSuccess({ expertDetail });
            } else {
              return ProfileActions.updateExpertDetailFailure({
                error: 'Cập nhật thông tin chuyên gia thất bại',
              });
            }
          }),
          catchError((error) => {
            const errorResponse = error.error;
            return of(
              ProfileActions.updateExpertDetailFailure({
                error:
                  errorResponse?.message ||
                  'Cập nhật thông tin chuyên gia thất bại',
              }),
            );
          }),
        ),
      ),
    ),
  );

  loadRecentNotifications$ = createEffect(() =>
    this.action$.pipe(
      ofType(ProfileActions.loadRecentNotifications),
      exhaustMap((action) =>
        this.notificationService
          .getTop5NewestNotificationsByUser(action.payload)
          .pipe(
            map((response) =>
              ProfileActions.loadRecentNotificationsSuccess({
                notifications: response.data ?? null,
              }),
            ),
            catchError((error) => {
              const errorResponse = error.error;
              return of(
                ProfileActions.loadRecentNotificationsFailure({
                  error: errorResponse?.message || 'Lấy thông báo thất bại',
                }),
              );
            }),
          ),
      ),
    ),
  );
}
