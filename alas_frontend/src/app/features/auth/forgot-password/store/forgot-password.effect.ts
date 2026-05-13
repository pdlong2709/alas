import { inject, Injectable } from "@angular/core";
import * as ForgotPasswordActions from "./forgot-password.action";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { Router } from "@angular/router";
import { catchError, exhaustMap, map, of, tap } from "rxjs";
import { LocalStorageEnum } from "../../../../shared/enums/local-storage.enum";
import { ForgotPasswordService } from "../../services/forgot-password.service";

@Injectable()
export class ForgotPasswordEffects {

    private action$ = inject(Actions);
    private forgotPasswordService = inject(ForgotPasswordService);
    private router = inject(Router);


    forgotPassword$ = createEffect(() =>
        this.action$.pipe(
            ofType(ForgotPasswordActions.requestForgotPasswordOtp),
            exhaustMap((action) => {
                console.log("Effect received action with payload:", action.payload);
                return this.forgotPasswordService.forgotPassword(action.payload).pipe(
                    map(() => {
                        return ForgotPasswordActions.requestForgotPasswordOtpSuccess({
                            message: 'Request forgot password OTP successful'
                        });
                    }),
                    catchError((error) => {
                        const errorResponse = error.error;
                        console.error('Request forgot password OTP error:', errorResponse);

                        return of(
                            ForgotPasswordActions.requestForgotPasswordOtpFailure({
                                error:
                                    errorResponse.message ||
                                    'Request forgot password OTP failed'
                            })
                        );
                    })
                )
            }

            )
        )
    );


    verifyOtp$ = createEffect(() =>
        this.action$.pipe(
            ofType(ForgotPasswordActions.verifyForgotPasswordOtp),

            exhaustMap((action) =>
                this.forgotPasswordService
                    .verifyOtpForgotPassword(action.payload)
                    .pipe(
                        map((res) =>
                            ForgotPasswordActions.verifyForgotPasswordOtpSuccess({
                                message: res.message ?? 'OTP verification successful',
                            })
                        ),

                        catchError((error) => {
                            const errorResponse = error.error;

                            return of(
                                ForgotPasswordActions.verifyForgotPasswordOtpFailure({
                                    error:
                                        errorResponse?.message ||
                                        'OTP verification failed',
                                })
                            );
                        })
                    )
            )
        )
    );


    resendOtp$ = createEffect(() =>
        this.action$.pipe(
            ofType(ForgotPasswordActions.resendForgotPasswordOtp),

            exhaustMap((action) =>
                this.forgotPasswordService
                    .forgotPassword(action.payload)
                    .pipe(
                        map(() =>
                            ForgotPasswordActions.requestForgotPasswordOtpSuccess({
                                message: 'Gửi lại OTP thành công',
                            })
                        ),

                        catchError((error) => {
                            const errorResponse = error.error;

                            return of(
                                ForgotPasswordActions.requestForgotPasswordOtpFailure({
                                    error:
                                        errorResponse?.message ||
                                        'Gửi lại OTP thất bại',
                                })
                            );
                        })
                    )
            )
        )
    );
    verifyOtpSuccessNavigate$ = createEffect(
        () =>
            this.action$.pipe(
                ofType(ForgotPasswordActions.verifyForgotPasswordOtpSuccess),
                tap(() => {
                    this.router.navigate(['/reset-password']);
                })
            ),
        { dispatch: false }
    );

    resetPasswordSuccessNavigate$ = createEffect(
        () =>
            this.action$.pipe(
                ofType(ForgotPasswordActions.resetPasswordSuccess),
                tap(() => {
                    this.router.navigate(['/login']);
                })
            ),
        { dispatch: false }
    );


}