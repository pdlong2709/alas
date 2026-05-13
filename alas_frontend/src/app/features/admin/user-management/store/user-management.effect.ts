import { inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { UserManagementService } from "../../services/user-management.service";
import * as UserMgmtActions from "./user-management.action";
import { catchError, exhaustMap, map, of, tap } from "rxjs";
import { PageInfo } from "@shared/models/api-response.model";
import { ToastService } from "@shared/components/toast/toast.service";

// TODO: Xóa đi tự viết lại khi có API thật — chỉ là ví dụ tham khảo
@Injectable()
export class UserMgmtEffects {
    private actions$ = inject(Actions);
    private userService = inject(UserManagementService);
    private toastService = inject(ToastService);

    filterUser$ = createEffect(() =>
        this.actions$.pipe(
            ofType(UserMgmtActions.filterUsers),
            exhaustMap(action =>
                this.userService.filterUser(action.payload).pipe(
                    map(response => {
                        const responseData = response.data;
                        const userList = responseData?.content;
                        const pageInfo: PageInfo = {
                            totalElements: responseData?.totalElements || 0,
                            totalPages: responseData?.totalPages || 0,
                            size: responseData?.size || 0,
                            number: responseData?.number || 0,
                            first: responseData?.first || false,
                            last: responseData?.last || false,
                            numberOfElements: responseData?.numberOfElements || 0,
                            empty: responseData?.empty || false
                        }
                        return UserMgmtActions.filterUsersSuccess({ users: userList ?? [], pageInfo: pageInfo });
                    }),
                    catchError(error => {
                        const errorResponse = error?.error;
                        const errorMessage = errorResponse?.message || 'Có lỗi khi lấy danh sách người dùng';
                        return of(UserMgmtActions.filterUsersFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    getUserStatistics$ = createEffect(() =>
        this.actions$.pipe(
            ofType(UserMgmtActions.getUserStatistics),
            exhaustMap(() =>
                this.userService.getUserStatistics().pipe(
                    map(response => {
                        return UserMgmtActions.getUserStatisticsSuccess({ statistics: response?.data ?? null });
                    }),
                    catchError(error => {
                        const errorResponse = error?.error;
                        const errorMessage = errorResponse?.message || 'Có lỗi khi lấy thống kê người dùng';
                        return of(UserMgmtActions.getUserStatisticsFailure({ error: errorMessage }));
                    }
                    )
                )
            )
        )
    );

    banUser$ = createEffect(() =>
        this.actions$.pipe(
            ofType(UserMgmtActions.banUser),
            exhaustMap((action) =>
                this.userService.banUser(action.payload).pipe(
                    map((response) => {
                        return UserMgmtActions.banUserSuccess({ userId: action.payload.userId, banReason: action.payload.reason });
                    }),
                    catchError(error => {
                        const errorResponse = error?.error;
                        const errorMessage = errorResponse?.message || 'Có lỗi khi khóa tài khoản người dùng';
                        return of(UserMgmtActions.banUserFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    banUserSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(UserMgmtActions.banUserSuccess),
            tap(() => {
                this.toastService.show('Khóa tài khoản thành công', 'success');
            }),
            map(() => UserMgmtActions.getUserStatistics())
        )
    );

    banUserFailure$ = createEffect(() =>
        this.actions$.pipe(
            ofType(UserMgmtActions.banUserFailure),
            tap(({ error }) => {
                this.toastService.show(error || 'Có lỗi khi khóa tài khoản người dùng', 'error');
            }),
        ),
        { dispatch: false }
    );

    unbanUser$ = createEffect(() =>
        this.actions$.pipe(
            ofType(UserMgmtActions.unbanUser),
            exhaustMap((action) =>
                this.userService.unbanUser(action.payload).pipe(
                    map((response) => {
                        return UserMgmtActions.unbanUserSuccess({ userId: action.payload.userId, unBanReason: action.payload.reason });
                    }),
                    catchError(error => {
                        const errorResponse = error?.error;
                        const errorMessage = errorResponse?.message || 'Có lỗi khi mở khóa tài khoản người dùng';
                        return of(UserMgmtActions.unbanUserFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    unbanUserSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(UserMgmtActions.unbanUserSuccess),
            tap(() => {
                this.toastService.show('Mở khóa tài khoản thành công', 'success');
            }),
            map(() => UserMgmtActions.getUserStatistics())
        )
    );

    unbanUserFailure$ = createEffect(() =>
        this.actions$.pipe(
            ofType(UserMgmtActions.unbanUserFailure),
            tap(({ error }) => {
                this.toastService.show(error || 'Có lỗi khi mở khóa tài khoản người dùng', 'error');
            }),
        ),
        { dispatch: false }
    );

    // ============ Get Expert Detail ============
    getExpertDetail$ = createEffect(() =>
        this.actions$.pipe(
            ofType(UserMgmtActions.getExpertDetail),
            exhaustMap((action) =>
                this.userService.getExpertDetail(action.userId).pipe(
                    map((response) => {
                        return UserMgmtActions.getExpertDetailSuccess({ expertDetail: response?.data ?? null });
                    }),
                    catchError(error => {
                        const errorResponse = error?.error;
                        const errorMessage = errorResponse?.message || 'Có lỗi khi lấy thông tin chuyên gia';
                        return of(UserMgmtActions.getExpertDetailFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );
}
