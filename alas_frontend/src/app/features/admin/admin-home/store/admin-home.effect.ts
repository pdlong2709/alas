import { inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { AdminHomeService } from "../../services/admin-home.service";
import * as AdminHomeActions from "./admin-home.action";
import { catchError, exhaustMap, map, of } from "rxjs";
import { ApiResponse } from "@shared/models/api-response.model";
import { TimeSeriesResponse } from "@features/models/admin-statistc.model";

// TODO: Xóa đi tự viết lại khi có API thật — chỉ là ví dụ tham khảo
@Injectable()
export class AdminHomeEffects {
    private actions$ = inject(Actions);
    private adminHomeService = inject(AdminHomeService);

    loadDashboardStats$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AdminHomeActions.loadDashboardStats),
            exhaustMap(() =>
                this.adminHomeService.getDashboardStats().pipe(
                    map((response: ApiResponse<any>) => {
                        const stats = response.data;
                        if (stats) {
                            return AdminHomeActions.loadDashboardStatsSuccess({ stats });
                        } else {
                            return AdminHomeActions.loadDashboardStatsFailure({ error: 'Không thể tải dữ liệu thống kê' });
                        }
                    }),
                    catchError((error) => {
                        const errorResponse = error.error;
                        return of(AdminHomeActions.loadDashboardStatsFailure({
                            error: errorResponse?.message || 'Không thể tải dữ liệu thống kê'
                        }));
                    })
                )
            )
        )
    );

    getProcessingTimeStatistics$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AdminHomeActions.getProcessingTimeStatistics),
            exhaustMap((action) =>
                this.adminHomeService.getProcessingTimeStatistics(action.payload).pipe(
                    map((response: ApiResponse<TimeSeriesResponse[]>) => {
                        return AdminHomeActions.getProcessingTimeStatisticsSuccess({
                            statistics: response?.data ?? []
                        });
                    }),
                    catchError((error) => {
                        const errorResponse = error?.error;
                        const errorMessage = errorResponse?.message || 'Không thể tải dữ liệu thời gian xử lý';
                        return of(AdminHomeActions.getProcessingTimeStatisticsFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );
}
