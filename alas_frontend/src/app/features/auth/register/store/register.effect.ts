import { inject, Injectable } from "@angular/core";
import * as RegisterActions from "./register.action";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { RegisterService } from "../../services/register.service";
import { Router } from "@angular/router";
import { catchError, exhaustMap, map, of, tap } from "rxjs";
import { LocalStorageEnum } from "../../../../shared/enums/local-storage.enum";

@Injectable()
export class RegisterEffects {

    private action$ = inject(Actions);
    private registerService = inject(RegisterService);
    private router = inject(Router);

    register$ = createEffect(() =>
        this.action$.pipe(
            ofType(RegisterActions.register),
            exhaustMap((action) =>
                this.registerService.register(action.payload).pipe(
                    map(() => {
                        return RegisterActions.registerSuccess({ message: 'Registration successful', payload: action.payload });
                    }),
                    catchError((error) => {
                        const errorResponse = error.error;
                        console.error('Register error:', errorResponse);
                        return of(RegisterActions.registerFailure({ error: errorResponse.message || 'Registration failed' }));
                    })
                )
            )
        )
    );

    registerSuccess$ = createEffect(() =>
        this.action$.pipe(
            ofType(RegisterActions.registerSuccess),
            tap((action) => {
                sessionStorage.setItem(LocalStorageEnum.PENDING_REGISTRATION_DATA, JSON.stringify(action.payload));
            }),
            map(() => RegisterActions.setOtpVerifySection({ isOtpVerifySection: true }))
        ),
        { dispatch: false }
    );

    verifyOtp$ = createEffect(() =>
        this.action$.pipe(
            ofType(RegisterActions.verifyOtp),
            exhaustMap((action) =>
                this.registerService.verifyOtp(action.payload).pipe(
                    map((response) => {
                        sessionStorage.setItem(LocalStorageEnum.VERIFY_SUCCESS, 'true');
                        return RegisterActions.verifyOtpSuccess({ response: response.data! });
                    }),
                    catchError((error) => {
                        console.error('Verify OTP error:', error);
                        const errorResponse = error.error;
                        return of(RegisterActions.verifyOtpFailure({ error: errorResponse.message || 'OTP verification failed' }));
                    })
                )
            )
        )
    );

    resendOtp$ = createEffect(() =>
        this.action$.pipe(
            ofType(RegisterActions.resendOtp),
            exhaustMap((action) =>
                this.registerService.register(action.payload).pipe(
                    map(() => {
                        return RegisterActions.registerSuccess({ message: 'Gửi lại OTP thành công', payload: action.payload });
                    }),
                    catchError((error) => {
                        const errorResponse = error.error;
                        return of(RegisterActions.registerFailure({ error: 'Gửi lại OTP thất bại' }));
                    })
                )
            )
        )
    );

    
}