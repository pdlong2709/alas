import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import * as ResetPasswordActions from './reset-password.action';
import * as ForgotPasswordActions from '../../forgot-password/store/forgot-password.action';
import { ResetPasswordService } from '../../services/reset-password.service';
import { ApiResponse } from '../../../../shared/models/api-response.model';
import { ToastService } from '@shared/components/toast/toast.service';
import { LocalStorageEnum } from '@shared/enums/local-storage.enum';
import { Store } from '@ngrx/store';

@Injectable()
export class ResetPasswordEffect {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private resetPasswordService = inject(ResetPasswordService);
  private router = inject(Router);
  private toastService = inject(ToastService); // Assuming you have a toast service for notifications
  resetPassword$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ResetPasswordActions.resetPassword),
      switchMap(({ payload }) =>
        this.resetPasswordService.resetPassword(payload).pipe(
          map((response: ApiResponse<any>) => {
            return ResetPasswordActions.resetPasswordSuccess({
              message: response.message || 'Mật khẩu đã được đặt lại thành công',
            });
          }),
          catchError(error => {
            const errorMessage = error?.error?.message || 'Có lỗi xảy ra khi đặt lại mật khẩu';
            return of(ResetPasswordActions.resetPasswordFailure({ error: errorMessage }));
          })
        )
      )
    )
  );

  resetPasswordSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ResetPasswordActions.resetPasswordSuccess),
        tap((message) => {
          // Optional: Show success notification
          this.toastService.success(message.message);
          sessionStorage.removeItem(
            LocalStorageEnum.PENDING_FORGOT_PASSWORD_DATA
          );
          sessionStorage.removeItem(LocalStorageEnum.VERIFY_SUCCESS);
          sessionStorage.removeItem(LocalStorageEnum.VERIFY_FORGOT_PASSWORD_SUCCESS);
          localStorage.removeItem(LocalStorageEnum.OTP_RESEND_ENDTIME);
          this.store.dispatch(ResetPasswordActions.resetResetPasswordState());
          this.store.dispatch(ForgotPasswordActions.cancelForgotPasswordFlow());
          this.router.navigate(['/login']);
        })
      ),
    { dispatch: false }
  );
}
