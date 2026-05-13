// core/guards/role-match.guard.ts
import { inject } from "@angular/core";
import { CanMatchFn } from "@angular/router";
import { Store } from "@ngrx/store";
import { selectAuthUser, selectIsInitialized } from "../../features/auth/login/store/auth.selector";
import { filter, map, switchMap, take } from "rxjs";

/**
 * RoleMatch — router dùng để quyết định route này có KHỚP với user hiện tại không.
 * Nếu không khớp → router bỏ qua route này và thử route tiếp theo.
 * Đợi app init xong trước khi kiểm tra role, tránh skip route sai khi token đang refresh.
 *
 * Dùng kèm route.data.roles
 */
export const roleMatch: CanMatchFn = (route) => {
    const store = inject(Store);

    return store.select(selectIsInitialized).pipe(
        filter(initialized => initialized), // Đợi app init xong
        take(1),
        switchMap(() => store.select(selectAuthUser).pipe(
            take(1),
            map(user => {
                const allowedRoles: string[] | undefined = route.data?.['roles'];
                if (!allowedRoles) return true; // không yêu cầu role → match
                if (!user) return true;         // chưa login → về login (do authGuard sẽ bắt)
                return allowedRoles.includes(user.role);
            })
        ))
    );
};