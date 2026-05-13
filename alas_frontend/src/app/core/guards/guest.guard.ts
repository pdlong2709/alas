import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { Store } from "@ngrx/store";
import { selectAuthUser, selectIsInitialized } from "../../features/auth/login/store/auth.selector";
import { filter, map, switchMap, take } from "rxjs";
import { UserRole } from "../../shared/enums/user-role.enum";

/**
 * Guest Guard — chỉ cho phép truy cập khi chưa đăng nhập.
 * Đợi app init xong trước khi kiểm tra, tránh cho vào guest route khi đang refresh token.
 */
export const guestGuard: CanActivateFn = (route, state) => {
    const router = inject(Router);
    const store = inject(Store);

    return store.select(selectIsInitialized).pipe(
        // filter(initialized => initialized), // Đợi app init xong
        take(1),
        switchMap(() => store.select(selectAuthUser).pipe(
            take(1),
            map((user) => {
                if (!user) return true;

                switch (user.role) {
                    case UserRole.ADMIN:
                        return router.createUrlTree(['/admin/dashboard']);
                    case UserRole.USER:
                        return router.createUrlTree(['/user-home']);
                    case UserRole.EXPERT:
                        return router.createUrlTree(['/expert-home']);
                    default:
                        return router.createUrlTree(['']);
                }
            })
        ))
    );
}