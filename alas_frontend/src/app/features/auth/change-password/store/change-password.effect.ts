import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import * as ChangePasswordActions from './change-password.action';
import { ChangePasswordService } from '../../services/change-password.service';
import { ToastService } from '../../../../shared/components/toast/toast.service';

@Injectable()
export class ChangePasswordEffect {
    private actions$ = inject(Actions);
    private changePasswordService = inject(ChangePasswordService);
    private toastService = inject(ToastService);

    changePassword$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ChangePasswordActions.changePassword),
            switchMap(({ payload }) =>
                this.changePasswordService.changePassword(payload).pipe(

                    map((res: any) => {
                        console.log('Change password response:', res);
                        return ChangePasswordActions.changePasswordSuccess({
                            message: res.message || 'Mật khẩu đã được thay đổi thành công',
                        })
                    }

                    ),

                    catchError(error => {
                        const errorResponse = error.error;
                        console.error('Change password error response:', errorResponse);
                        return of(
                            ChangePasswordActions.changePasswordFailure({
                                error:
                                    errorResponse?.message ||
                                    'Mật khẩu hiện tại không đúng',
                            })
                        );
                    })
                )
            )
        )
    );


    changePasswordSuccess$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(ChangePasswordActions.changePasswordSuccess),
                tap(({ message }) => {
                    this.toastService.show(message, 'success');
                })
            ),
        { dispatch: false }
    );
    changePasswordFailure$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(ChangePasswordActions.changePasswordFailure),
                tap(({ error }) => {
                    this.toastService.show(error, 'error');
                })
            ),
        { dispatch: false }
    );
}
