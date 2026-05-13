import { inject, Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { LegalCaseManagementService } from "@features/expert/service/legal-case-management.service";
import { act, Actions, createEffect, ofType } from "@ngrx/effects";
import * as LegalCaseMngActions from "./legal-case-management.action";
import * as NotificationActions from "@features/notification/notification/store/notification.action";
import { catchError, exhaustMap, map, of, tap, withLatestFrom } from "rxjs";
import { PageInfo } from "@shared/models/api-response.model";
import { ToastService } from "@shared/components/toast/toast.service";
import { Store } from "@ngrx/store";
import { selectAuthUser } from "@features/auth/login/store/auth.selector";
import { response } from "express";
import { error } from "console";

@Injectable()
export class LegalCaseManagementEffects {
    private action$ = inject(Actions);
    private legalCaseManagementService = inject(LegalCaseManagementService);
    private toastService = inject(ToastService);
    private store = inject(Store);
    private router = inject(Router);

    getAllLegalScenariosByUser$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.getAllLegalScenariosByUser),
            exhaustMap((action) =>
                this.legalCaseManagementService.getAllLegalScenariosByUser(action.payload).pipe(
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
                        return LegalCaseMngActions.getAllLegalScenariosByUserSuccess({ legalScenarios: legalScenarioList || null, pageInfo: pageInfo });
                    }),
                    catchError((error) => {
                        const errorResponse = error.error;
                        return of(LegalCaseMngActions.getAllLegalScenariosByUserFailure({ error: errorResponse?.message || 'Lấy danh sách tình huống pháp lý thất bại' }));
                    })
                )
            )
        )
    );

    getAllCategories$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.getAllCategories),
            exhaustMap((action) =>
                this.legalCaseManagementService.getAllCategories().pipe(
                    map((response) => {
                        const categories = response.data;
                        return LegalCaseMngActions.getAllCategoriesSuccess({ categories: categories || null });
                    }),
                    catchError((error) => {
                        const errorResponse = error.error;
                        return of(LegalCaseMngActions.getAllCategoriesFailure({ error: errorResponse?.message || 'Lấy danh sách loại tình huống pháp lý thất bại' }));
                    })
                )
            )
        )
    );

    filterScenarios$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.filterScenarios),
            exhaustMap((action) =>
                this.legalCaseManagementService.filterScenarios(action.payload).pipe(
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
                        return LegalCaseMngActions.filterScenariosSuccess({ legalScenarios: legalScenarioList || null, pageInfo: pageInfo });
                    }
                    ),
                    catchError((error) => {
                        const errorResponse = error.error;
                        return of(LegalCaseMngActions.filterScenariosFailure({ error: errorResponse?.message || 'Lọc tình huống pháp lý thất bại' }));
                    })
                )
            )
        )
    );

    deleteScenario$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.deleteScenario),
            exhaustMap((action) =>
                this.legalCaseManagementService.deleteScenario(action.payload).pipe(
                    map(() => LegalCaseMngActions.deleteScenarioSuccess({ scenarioId: action.payload.scenarioId })),
                    catchError((error) => {
                        const errorResponse = error.error;
                        return of(LegalCaseMngActions.deleteScenarioFailure({ error: errorResponse?.message || 'Xóa tình huống pháp lý thất bại' }));
                    })
                )
            )
        )
    );

    deleteScenarioSuccess$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.deleteScenarioSuccess),
            withLatestFrom(this.store.select(selectAuthUser)),
            tap(() => this.toastService.show('Xóa tình huống thành công', 'success')),
            map(([_, user]) => LegalCaseMngActions.countScenarioByStatus({ payload: { userId: user!.id } }))
        )
    );

    deleteScenarioFailure$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.deleteScenarioFailure),
            tap(({ error }) => this.toastService.show(error || 'Xóa tình huống thất bại', 'error'))
        ), { dispatch: false }
    );

    submitScenario$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.submitScenario),
            exhaustMap((action) =>
                this.legalCaseManagementService.submitScenario(action.payload).pipe(
                    map((response) => {
                        return LegalCaseMngActions.submitScenarioSuccess({ crudScenario: response.data || null });
                    }),
                    catchError((error) => {
                        const errorResponse = error.error;
                        return of(LegalCaseMngActions.submitScenarioFailure({ error: errorResponse?.message || 'Gửi tình huống pháp lý thất bại' }));
                    })
                )
            )
        )
    );

    submitScenarioSuccess$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.submitScenarioSuccess),
            withLatestFrom(this.store.select(selectAuthUser)),
            tap(() => this.toastService.show('Đóng góp kịch bản pháp lý thành công. Vui lòng đợi admin duyệt!', 'success')),
            map(([_, user]) => LegalCaseMngActions.countScenarioByStatus({ payload: { userId: user!.id } }))
        )
    );

    submitScenarioFailure$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.submitScenarioFailure),
            tap(({ error }) => this.toastService.show(error || 'Đóng góp kịch bản pháp lý thất bại', 'error'))
        ), { dispatch: false }
    );

    // ==== Count scenario by status ====
    countScenarioByStatus$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.countScenarioByStatus),
            exhaustMap((action) =>
                this.legalCaseManagementService.countScenarioByStatus(action.payload).pipe(
                    map((response) => {
                        return LegalCaseMngActions.countScenarioByStatusSuccess({ counts: response.data || null });
                    }),
                    catchError((error) => {
                        const errorResponse = error.error;
                        return of(LegalCaseMngActions.countScenarioByStatusFailure({ error: errorResponse?.message || 'Đếm tình huống theo trạng thái thất bại' }));
                    })
                )
            )
        )
    );

    // ==== Assign scenario to AI ====
    assignScenarioToAI$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.assignScenarioToAI),
            exhaustMap((action) =>
                this.legalCaseManagementService.assignScenarioToAI(action.payload).pipe(
                    map(() => LegalCaseMngActions.assignScenarioToAISuccess({ scenarioId: action.payload.scenarioId })),
                    catchError((error) => {
                        const errorResponse = error.error;
                        return of(LegalCaseMngActions.assignScenarioToAIFailure({ error: errorResponse?.message || 'Gán tình huống cho AI thất bại' }));
                    })
                )
            )
        )
    );

    // ==== UnAssign scenario to AI ====
    unAssignScenarioToAI$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.unAssignScenarioToAI),
            exhaustMap((action) =>
                this.legalCaseManagementService.unAssignScenarioToAI(action.payload).pipe(
                    map(() => LegalCaseMngActions.unAssignScenarioToAISuccess({ scenarioId: action.payload.scenarioId })),
                    catchError((error) => {
                        const errorResponse = error.error;
                        return of(LegalCaseMngActions.unAssignScenarioToAIFailure({ error: errorResponse?.message || 'Bỏ gán tình huống cho AI thất bại' }));
                    })
                )
            )
        )
    );

    createScenario$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.createScenario),
            exhaustMap((action) =>
                this.legalCaseManagementService.createScenario(action.payload).pipe(
                    map((response) => {
                        return LegalCaseMngActions.createScenarioSuccess({ scenario: response.data || null });
                    }),
                    catchError((error) => {
                        const errorResponse = error.error;
                        return of(LegalCaseMngActions.createScenarioFailure({ error: errorResponse?.message || 'Tạo tình huống pháp lý thất bại' }));
                    }
                    )
                )
            )
        )
    );

    createScenarioSuccess$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.createScenarioSuccess),
            withLatestFrom(this.store.select(selectAuthUser)),
            tap(() => {
                this.toastService.show('Tạo tình huống pháp lý thành công. Hãy thêm luật liên quan.', 'success');
            }),
            map(([scenario, user]) => NotificationActions.countNotificationByUser({ payload: { userId: user!.id } }))
        )
    );

    createScenarioFailure$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.createScenarioFailure),
            tap(({ error }) => this.toastService.show(error || 'Tạo tình huống pháp lý thất bại', 'error'))
        ), { dispatch: false }
    );

    createScenarioLegalReference$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.createScenarioLegalReference),
            exhaustMap((action) =>
                this.legalCaseManagementService.createScenarioLegalReference(action.payload).pipe(
                    map((response) => LegalCaseMngActions.createScenarioLegalReferenceSuccess({ reference: response.data || null })),
                    catchError((error) => {
                        const errorResponse = error.error;
                        return of(LegalCaseMngActions.createScenarioLegalReferenceFailure({ error: errorResponse?.message || 'Tạo tham chiếu pháp lý cho tình huống thất bại' }));
                    })
                )
            )
        )
    );

    createScenarioLegalReferenceSuccess$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.createScenarioLegalReferenceSuccess),
            tap(() => this.toastService.show('Thêm luật liên quan thành công', 'success'))
        ), { dispatch: false }
    );

    createScenarioLegalReferenceFailure$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.createScenarioLegalReferenceFailure),
            tap(({ error }) => this.toastService.show(error || 'Thêm luật liên quan thất bại', 'error'))
        ), { dispatch: false }
    );

    // ==== Get Detail Scenario ====
    getDetailScenario$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.getDetailScenario),
            exhaustMap((action) =>
                this.legalCaseManagementService.getDetailScenario(action.payload).pipe(
                    map((response) => {
                        return LegalCaseMngActions.getDetailScenarioSuccess({ detailScenario: response.data || null });
                    }),
                    catchError((error) => {
                        const errorResponse = error.error;
                        return of(LegalCaseMngActions.getDetailScenarioFailure({ error: errorResponse?.message || 'Lấy chi tiết tình huống pháp lý thất bại' }));
                    })
                )
            )
        )
    );

    getDetailScenarioFailure$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.getDetailScenarioFailure),
            tap(({ error }) => {
                this.toastService.show(error || 'Lấy chi tiết tình huống pháp lý thất bại', 'error');
                this.router.navigate(['expert/legal-case-management']);
            })
        ), { dispatch: false }
    );

    editScenario$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.editScenario),
            exhaustMap((action) =>
                this.legalCaseManagementService.editScenario(action.payload).pipe(
                    map((response) => {
                        return LegalCaseMngActions.editScenarioSuccess({ scenario: response.data || null });
                    }),
                    catchError((error) => {
                        const errorResponse = error.error;
                        return of(LegalCaseMngActions.editScenarioFailure({ error: errorResponse?.message || 'Chỉnh sửa tình huống pháp lý thất bại' }));
                    })
                )
            )
        )
    );

    editScenarioSuccess$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.editScenarioSuccess),
            tap(() => {
                this.toastService.show('Chỉnh sửa tình huống pháp lý thành công', 'success');
            })
        ), { dispatch: false }
    );

    editScenarioFailure$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.editScenarioFailure),
            tap(({ error }) => this.toastService.show(error || 'Chỉnh sửa tình huống pháp lý thất bại', 'error'))
        ), { dispatch: false }
    );

    editListReferenceScenario$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.editListReferenceScenario),
            exhaustMap((action) =>
                this.legalCaseManagementService.editListReferenceScenario(action.payload).pipe(
                    map(() => LegalCaseMngActions.editListReferenceScenarioSuccess()),
                    catchError((error) => {
                        const errorResponse = error.error;
                        return of(LegalCaseMngActions.editListReferenceScenarioFailure({ error: errorResponse?.message || 'Chỉnh sửa danh sách luật liên quan thất bại' }));
                    })
                )
            )
        )
    );

    editListReferenceScenarioSuccess$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.editListReferenceScenarioSuccess),
            tap(() => this.toastService.show('Chỉnh sửa danh sách luật liên quan thành công', 'success'))
        ), { dispatch: false }
    );

    editListReferenceScenarioFailure$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.editListReferenceScenarioFailure),
            tap(({ error }) => this.toastService.show(error || 'Chỉnh sửa danh sách luật liên quan thất bại', 'error'))
        ), { dispatch: false }
    );

    editItemReferenceScenario$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.editItemReferenceScenario),
            exhaustMap((action) =>
                this.legalCaseManagementService.editItemReferenceScenario(action.payload).pipe(
                    map(() => LegalCaseMngActions.editItemReferenceScenarioSuccess()),
                    catchError((error) => {
                        const errorResponse = error.error;
                        return of(LegalCaseMngActions.editItemReferenceScenarioFailure({ error: errorResponse?.message || 'Chỉnh sửa luật liên quan thất bại' }));
                    })
                )
            )
        )
    )

    editItemReferenceScenarioSuccess$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.editItemReferenceScenarioSuccess),
            tap(() => this.toastService.show('Chỉnh sửa luật liên quan thành công', 'success'))
        ), { dispatch: false }
    );

    editItemReferenceScenarioFailure$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalCaseMngActions.editItemReferenceScenarioFailure),
            tap(({ error }) => this.toastService.show(error || 'Chỉnh sửa luật liên quan thất bại', 'error'))
        ), { dispatch: false }
    );
}