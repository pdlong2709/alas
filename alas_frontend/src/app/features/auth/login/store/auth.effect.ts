import { inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { AuthService } from "../../../../core/auth/auth.service";
import { Router } from "@angular/router";
import * as AuthActions from "./auth.action";
import { catchError, exhaustMap, map, of, switchMap, tap } from "rxjs";
import { UserService } from "@features/user/services/user.service";
import { UserProfile } from "@shared/models/user-profile.model";
import { SocialAuthService } from "@abacritt/angularx-social-login";
import { Store } from "@ngrx/store";
import * as ForgotPasswordActions from "../../forgot-password/store/forgot-password.action";
import { LocalStorageEnum } from "@shared/enums/local-storage.enum";
@Injectable()
export class AuthEffects {
    action$ = inject(Actions)
    store = inject(Store);
    constructor(
        private authService: AuthService,
        private userService: UserService,
        private socialAuthService: SocialAuthService,
        private router: Router
    ) { }

    login$ = createEffect(() =>
        this.action$.pipe(
            ofType(AuthActions.login),

            exhaustMap(action =>
                this.authService.login({
                    email: action.email,
                    password: action.password
                }).pipe(

                    tap(res => {
                        this.authService.setToken(res.accessToken)
                        action.rememberMe
                            ? this.authService.setRememberUser({ email: action.email, password: action.password })
                            : this.authService.removeRememberUser();
                    }),

                    switchMap((response) =>
                        this.userService.getUserProfile().pipe(
                            map(profileRes => {
                                if (!profileRes.data) {
                                    throw new Error('No user data returned from profile API');
                                }

                                return AuthActions.loginSuccessWithProfile({
                                    user: profileRes.data,
                                    loginResponse: response,
                                    rememberMe: action.rememberMe
                                });
                            }
                            )

                        )
                    ),

                    catchError(error => {
                        this.authService.removeToken();

                        return of(
                            AuthActions.loginFailure({
                                error: error.error?.message || 'Login failed'
                            })
                        );
                    })

                )
            )
        )
    );

    loginSuccessWithProfile$ = createEffect(() =>
        this.action$.pipe(
            ofType(AuthActions.loginSuccessWithProfile),
            tap(({ user, loginResponse }) => {
                this.authService.setToken(loginResponse.accessToken);
                if (user.role === 'ADMIN') {
                    console.log('Đăng nhập thành công với vai trò ADMIN, chuyển hướng đến /admin/dashboard');
                    this.router.navigate(['/admin/dashboard']);
                } else if (user.role === 'EXPERT') {
                    this.router.navigate(['/expert-home']);
                }
                else {
                    this.router.navigate(['/user-home']);
                }
            })
        ),
        { dispatch: false }
    );

    loginWithGoogle$ = createEffect(() =>
        this.action$.pipe(
            ofType(AuthActions.loginGoogle),

            exhaustMap(action =>
                this.authService.loginWithGoogle({
                    idToken: action.idToken
                }).pipe(

                    // lưu token trước
                    tap(res => {
                        this.authService.setToken(res.accessToken);
                        this.authService.removeRememberUser();
                    }),

                    // gọi API lấy profile
                    switchMap(response =>
                        this.userService.getUserProfile().pipe(
                            map(profileRes => {
                                if (!profileRes.data) {
                                    throw new Error('No user data returned from profile API');
                                }

                                return AuthActions.loginSuccessWithProfile({
                                    user: profileRes.data,
                                    loginResponse: response,
                                    rememberMe: false
                                });
                            })
                        )
                    ),

                    catchError(error => {
                        this.authService.removeToken();
                        this.socialAuthService.signOut(true).catch(() => {
                            // Ignore error nếu không có Google session
                        });
                        return of(
                            AuthActions.loginFailure({
                                error: error.error?.message || 'Login failed'
                            })
                        );
                    })
                )
            )
        )
    );

    initAuth$ = createEffect(() =>
        this.action$.pipe(
            ofType(AuthActions.initAuth),
            exhaustMap((action) => {
                const token = this.authService.getToken();

                if (token) {
                    // Nếu có token, gọi API lấy profile
                    return this.userService.getUserProfile().pipe(
                        map(profileRes => {
                            if (!profileRes.data) {
                                throw new Error('No user data returned from profile API');
                            }
                            return AuthActions.initAuthSuccess({ user: profileRes.data });
                        }),
                        catchError((error) => {
                            // Nếu lỗi (token không hợp lệ, hết hạn, ...), xóa token và trả về initAuthFailure
                            return of(AuthActions.initAuthFailure());

                            // Kiểm tra nếu là lỗi do hủy request (F5) hoặc mất mạng
                            // status === 0 thường là do trình duyệt cancel request hoặc CORS/Network error
                            // if (error.status === 0) {
                            //     return of(AuthActions.initAuthFailure());
                            // }

                            // return of(AuthActions.logout());
                        })
                    );
                } else {
                    // Nếu không có token, trả về initAuthFailure ngay lập tức
                    return of(AuthActions.initAuthFailure());
                }
            })
        )
    );

    logout$ = createEffect(() =>
        this.action$.pipe(
            ofType(AuthActions.logout),
            exhaustMap(() =>
                this.authService.logout().pipe(
                    catchError(() => of(void 0)),
                    tap(() => {
                        this.authService.removeToken();
                        localStorage.removeItem(LocalStorageEnum.OCR_PARSE_JOB_ID);
                        localStorage.removeItem(LocalStorageEnum.OCR_PARSE_JOB_STATUS);
                        // logout google session nếu có
                        this.socialAuthService.signOut(true).catch(() => {
                            // Ignore error nếu không có Google session
                        });
                        this.store.dispatch(ForgotPasswordActions.resetForgotPasswordState());
                    })
                )
            )
        ),
        { dispatch: false }
    );

}