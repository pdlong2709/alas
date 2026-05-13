import { HttpErrorResponse, HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { AuthService } from '../auth/auth.service';
import { Router } from '@angular/router';

let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<string | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const token = authService.getToken();

    // 1. Gắn Token vào Header
    let authReq = req;
    if (token) {
        authReq = addTokenHeader(req, token);
    }

    // 2. Handle Request
    return next(authReq).pipe(
        catchError((error) => {
            // Logic: Chỉ bắt lỗi 401 và loại trừ request login/refresh để tránh lặp vô hạn
            if (
                error instanceof HttpErrorResponse &&
                error.status === 401 &&
                !req.url.includes('/auth/login') &&
                !req.url.includes('/auth/googleLogin') &&
                !req.url.includes('/auth/refreshToken')
            ) {
                console.log('Intercepted 401 error, attempting to refresh token...', error);
                return handle401Error(authReq, next, authService, router);
            }

            return throwError(() => error);
        })
    );
};

// --- Helper Functions ---

const addTokenHeader = (request: HttpRequest<any>, token: string) => {
    return request.clone({
        setHeaders: {
            Authorization: `Bearer ${token}`
        }
    });
};

const handle401Error = (
    request: HttpRequest<any>,
    next: HttpHandlerFn,
    authService: AuthService,
    router: Router
): Observable<any> => {

    // Nếu chưa có token mới, bắt đầu quá trình refresh
    if (!isRefreshing) {
        isRefreshing = true;
        refreshTokenSubject.next(null); // Đóng hàng đợi

        return authService.refreshToken().pipe(
            switchMap((response: any) => {
                isRefreshing = false;

                // lưu token mới vào localStorage
                const newAccessToken = response.accessToken || "";
                if (!newAccessToken) {
                    // Nếu refresh thành công nhưng không có token mới -> Coi như lỗi
                    throw new Error('No access token returned');
                }

                authService.setToken(newAccessToken);

                // Bắn tín hiệu cho các request đang chờ
                refreshTokenSubject.next(newAccessToken);

                // Retry request gốc
                return next(addTokenHeader(request, newAccessToken));
            }),
            catchError((err) => {
                // Refresh thất bại (hết hạn session, lỗi server...)
                isRefreshing = false;
                // authService.logout(); // Xóa local storage
                authService.removeToken();
                router.navigate(['/login']);
                return throwError(() => err);
            })
        );
    } else {
        // Nếu đang refresh, các request đến sau sẽ đợi ở đây
        return refreshTokenSubject.pipe(
            filter((token) => token != null), // Chỉ chạy khi có token mới
            take(1),
            switchMap((token) => {
                return next(addTokenHeader(request, token!));
            })
        );
    }
};