import { inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { LegalScenarioManagementService } from "../../services/legal-scenario-management.service";
import * as LegalScenarioMgmtActions from "./legal-scenario-management.action";
import { catchError, exhaustMap, map, of, tap, withLatestFrom } from "rxjs";
import { PageInfo } from "@shared/models/api-response.model";
import { ToastService } from "@shared/components/toast/toast.service";
import { Store } from "@ngrx/store";
import { PrecedentService } from "@features/admin/services/precedent.service";

@Injectable()
export class LegalScenarioMgmtEffects {
    private actions$ = inject(Actions);
    private scenarioService = inject(LegalScenarioManagementService);
    private precedentService = inject(PrecedentService);
    private toastService = inject(ToastService);

    filterScnarios$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.filterScenarios),
            exhaustMap((action) =>
                this.scenarioService.filterScenarios(action.payload).pipe(
                    map((response) => {
                        const responseData = response.data;
                        const legalScenarioList = responseData?.content;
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
                        return LegalScenarioMgmtActions.filterScenariosSuccess({ legalScenarios: legalScenarioList ?? [], pageInfo: pageInfo });
                    }),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || "Lỗi khi lọc kịch bản pháp lý";
                        return of(LegalScenarioMgmtActions.filterScenariosFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    // ====== Count scenario by status ======
    countScenarioByStatus$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.countScenarioByStatus),
            exhaustMap(() =>
                this.scenarioService.countScenarioByStatus().pipe(
                    map((response) => {
                        const countByStatusList = response.data;
                        return LegalScenarioMgmtActions.countScenarioByStatusSuccess({ countByStatus: countByStatusList ?? [] });
                    }),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || "Lỗi khi đếm kịch bản theo trạng thái";
                        return of(LegalScenarioMgmtActions.countScenarioByStatusFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    // ====== Reject scenario ======
    rejectScenario$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.rejectScenario),
            exhaustMap((action) =>
                this.scenarioService.rejectLegalScenario(action.payload).pipe(
                    map(() => {
                        return LegalScenarioMgmtActions.rejectScenarioSuccess({ scenarioId: action.payload.scenarioId, rejectReason: action.payload.reason });
                    }),
                    catchError(error => {
                        const errorMessage = error?.error?.message || "Lỗi khi từ chối kịch bản pháp lý";
                        return of(LegalScenarioMgmtActions.rejectScenarioFailure({ error: errorMessage }));
                    })

                )
            )
        )
    );

    rejectScenarioSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.rejectScenarioSuccess),
            tap(() => {
                return this.toastService.show("Từ chối kịch bản pháp lý thành công", "success");
            }),
            map((scenarioId) => LegalScenarioMgmtActions.countScenarioByStatus())
        )
    );

    rejectScenarioFailure$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.rejectScenarioFailure),
            tap(({ error }) => {
                return this.toastService.show(error || "Từ chối tình huống thất bại", "error");
            }),
        ),
        { dispatch: false }
    );

    // ====== Approve scenario ======
    approveScenario$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.approveScenario),
            exhaustMap((action) =>
                this.scenarioService.approveLegalScenario(action.payload).pipe(
                    map((response) => {
                        return LegalScenarioMgmtActions.approveScenarioSuccess({ scenarioId: action.payload.scenarioId });
                    }),
                    catchError(error => {
                        const errorMessage = error?.error?.message || "Lỗi khi phê duyệt kịch bản pháp lý";
                        return of(LegalScenarioMgmtActions.approveScenarioFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    approveScenarioSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.approveScenarioSuccess),
            tap(() => {
                return this.toastService.show("Phê duyệt kịch bản pháp lý thành công", "success");
            }),
            map((scenarioId) => LegalScenarioMgmtActions.countScenarioByStatus())
        )
    );

    approveScenarioFailure$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.approveScenarioFailure),
            tap(({ error }) => {
                return this.toastService.show(error || "Phê duyệt tình huống thất bại", "error");
            }),
        ),
        { dispatch: false }
    );

    // ====== Handle Request Delete Scenario ======
    handleRequestDeleteScenario$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.handleRequestDeleteScenario),
            exhaustMap((action) =>
                this.scenarioService.handleRequestDeleteScenario(action.payload).pipe(
                    map(() => {
                        return LegalScenarioMgmtActions.handleRequestDeleteScenarioSuccess({ scenarioId: action.payload.scenarioId, actionType: action.payload.handleActionType });
                    }),
                    catchError(error => {
                        const errorMessage = error?.error?.message || "Lỗi khi xử lý yêu cầu xóa tình huống";
                        return of(LegalScenarioMgmtActions.handleRequestDeleteScenarioFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    handleRequestDeleteScenarioSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.handleRequestDeleteScenarioSuccess),
            tap(() => {
                return this.toastService.show("Xử lý yêu cầu xóa tình huống thành công", "success");
            }),
            map(() => LegalScenarioMgmtActions.countScenarioByStatus())
        )
    );

    handleRequestDeleteScenarioFailure$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.handleRequestDeleteScenarioFailure),
            tap(({ error }) => {
                return this.toastService.show(error || "Xử lý yêu cầu xóa tình huống thất bại", "error");
            }),
        ),
        { dispatch: false }
    );

    // ====== Handle Request Unassign Scenario ======
    handleRequestUnassignScenario$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.handleRequestUnassignScenario),
            exhaustMap((action) =>
                this.scenarioService.handleRequestUnassignScenario(action.payload).pipe(
                    map(() => {
                        return LegalScenarioMgmtActions.handleRequestUnassignScenarioSuccess({ scenarioId: action.payload.scenarioId, actionType: action.payload.handleActionType });
                    }),
                    catchError(error => {
                        const errorMessage = error?.error?.message || "Lỗi khi xử lý yêu cầu hủy gán AI";
                        return of(LegalScenarioMgmtActions.handleRequestUnassignScenarioFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    handleRequestUnassignScenarioSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.handleRequestUnassignScenarioSuccess),
            tap(() => {
                return this.toastService.show("Xử lý yêu cầu hủy gán AI thành công", "success");
            }),
            map(() => LegalScenarioMgmtActions.countScenarioByStatus())
        )
    );

    handleRequestUnassignScenarioFailure$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.handleRequestUnassignScenarioFailure),
            tap(({ error }) => {
                return this.toastService.show(error || "Xử lý yêu cầu hủy gán AI thất bại", "error");
            }),
        ),
        { dispatch: false }
    );

    // ====== Precedent ======
    filterPrecedents$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.filterPrecedents),
            exhaustMap((action) =>
                this.precedentService.filterPrecedentAdmin(action.payload).pipe(
                    map((response) => {
                        const responseData = response.data;
                        const precedentList = responseData?.content ?? [];
                        const pageInfo: PageInfo = {
                            totalElements: responseData?.totalElements || 0,
                            totalPages: responseData?.totalPages || 0,
                            size: responseData?.size || 0,
                            number: responseData?.number || 0,
                            first: responseData?.first || false,
                            last: responseData?.last || false,
                            numberOfElements: responseData?.numberOfElements || 0,
                            empty: responseData?.empty || false,
                        };
                        return LegalScenarioMgmtActions.filterPrecedentsSuccess({ precedents: precedentList, pageInfo });
                    }),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || "Lỗi khi lọc án lệ";
                        return of(LegalScenarioMgmtActions.filterPrecedentsFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    publishPrecedent$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.publishPrecedent),
            exhaustMap((action) =>
                this.precedentService.publishPrecedent(action.payload).pipe(
                    map(() => LegalScenarioMgmtActions.publishPrecedentSuccess({ precedentId: action.payload.precedentId })),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || "Lỗi khi đăng tải án lệ";
                        return of(LegalScenarioMgmtActions.publishPrecedentFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    publishPrecedentSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.publishPrecedentSuccess),
            tap(() => this.toastService.show("Đăng tải án lệ thành công", "success")),
            map(() => LegalScenarioMgmtActions.getPrecedentStatistics())
        )
    );

    publishPrecedentFailure$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.publishPrecedentFailure),
            tap(({ error }) => this.toastService.show(error || "Đăng tải án lệ thất bại", "error"))
        ),
        { dispatch: false }
    );

    unPublishPrecedent$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.unPublishPrecedent),
            exhaustMap((action) =>
                this.precedentService.unPublishPrecedent(action.payload).pipe(
                    map(() => LegalScenarioMgmtActions.unPublishPrecedentSuccess({ precedentId: action.payload.precedentId })),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || "Lỗi khi hạ trạng thái án lệ";
                        return of(LegalScenarioMgmtActions.unPublishPrecedentFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    unPublishPrecedentSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.unPublishPrecedentSuccess),
            tap(() => this.toastService.show("Hạ trạng thái án lệ thành công", "success")),
            map(() => LegalScenarioMgmtActions.getPrecedentStatistics())
        )
    );

    unPublishPrecedentFailure$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.unPublishPrecedentFailure),
            tap(({ error }) => this.toastService.show(error || "Hạ trạng thái án lệ thất bại", "error"))
        ),
        { dispatch: false }
    );

    deletePrecedent$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.deletePrecedent),
            exhaustMap((action) =>
                this.precedentService.deletePrecedent(action.payload).pipe(
                    map(() => LegalScenarioMgmtActions.deletePrecedentSuccess({ precedentId: action.payload.precedentId })),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || "Lỗi khi xóa án lệ";
                        return of(LegalScenarioMgmtActions.deletePrecedentFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    deletePrecedentSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.deletePrecedentSuccess),
            tap(() => this.toastService.show("Xóa án lệ thành công", "success")),
            map(() => LegalScenarioMgmtActions.getPrecedentStatistics())
        )
    );

    deletePrecedentFailure$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.deletePrecedentFailure),
            tap(({ error }) => this.toastService.show(error || "Xóa án lệ thất bại", "error"))
        ),
        { dispatch: false }
    );

    getPrecedentStatistics$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.getPrecedentStatistics),
            exhaustMap(() =>
                this.precedentService.getPrecedentStatistics().pipe(
                    map((response) => LegalScenarioMgmtActions.getPrecedentStatisticsSuccess({ statistics: response?.data! })),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || "Lỗi khi lấy thống kê án lệ";
                        return of(LegalScenarioMgmtActions.getPrecedentStatisticsFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    getPrecedentStatisticsFailure$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalScenarioMgmtActions.getPrecedentStatisticsFailure),
            tap(({ error }) => this.toastService.show(error || "Lấy thống kê án lệ thất bại", "error"))
        ),
        { dispatch: false }
    );
}
