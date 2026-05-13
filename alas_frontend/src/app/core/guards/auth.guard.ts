import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { Store } from "@ngrx/store";
import { selectAuthUser, selectIsInitialized } from "../../features/auth/login/store/auth.selector";
import { filter, map, switchMap, take } from "rxjs";

/**
 * Auth Guard dùng để bảo vệ các route chỉ cho phép truy cập khi người dùng đã đăng nhập.
 * Đợi app khởi tạo xong (initialized = true) trước khi kiểm tra user,
 * tránh trường hợp guard chạy khi token đang được refresh → user = null → redirect sai.
 */
export const authGuard: CanActivateFn = (route, state) => {
    const store = inject(Store);
    const router = inject(Router);

    return store.select(selectIsInitialized).pipe(
        filter(initialized => initialized), // Đợi cho đến khi app init xong
        take(1),
        switchMap(() => store.select(selectAuthUser).pipe(
            take(1),
            map((user) => {
                if (!user) {
                    return router.createUrlTree(['/login'], {
                        queryParams: { returnUrl: state.url }
                    });
                }
                return true;
            })
        ))
    );
}