import { inject, Injectable } from "@angular/core";
import { PolicyService } from "@features/admin/services/policy.service";
import { TermOfServiceService } from "@features/admin/services/term-of-service.service";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { ToastService } from "@shared/components/toast/toast.service";
import * as DetailEditPolicyActions from "./detail-edit-policy.action";
import { catchError, exhaustMap, map, of } from "rxjs";

@Injectable()
export class DetailEditPolicyEffects {
    private actions$ = inject(Actions);
    private policyService = inject(PolicyService);
    private termOfServiceService = inject(TermOfServiceService);
    private toastService = inject(ToastService);

    // ============ privacy policy =============
    getPrivacyPolicyDetail$ = createEffect(() =>
        this.actions$.pipe(
            ofType(DetailEditPolicyActions.getPrivacyPolicyDetail),
            exhaustMap((action) =>
                this.policyService.getPrivacyPolicyDetail(action.privacyPolicyId).pipe(
                    map((response) => {
                        return DetailEditPolicyActions.getPrivacyPolicyDetailSuccess({ privacyPolicy: response?.data ?? null });
                    }),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || 'Có lỗi xảy ra khi tải chi tiết chính sách bảo mật.';
                        return of(DetailEditPolicyActions.getPrivacyPolicyDetailFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    editPrivacyPolicy$ = createEffect(() =>
        this.actions$.pipe(
            ofType(DetailEditPolicyActions.editPrivacyPolicy),
            exhaustMap((action) =>
                this.policyService.editPrivacyPolicy(action.payload).pipe(
                    map((response) => {
                        return DetailEditPolicyActions.editPrivacyPolicySuccess({ privacyPolicy: response?.data ?? null });
                    }),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || 'Có lỗi xảy ra khi chỉnh sửa chính sách bảo mật.';
                        return of(DetailEditPolicyActions.editPrivacyPolicyFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    editPrivacyPolicySuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(DetailEditPolicyActions.editPrivacyPolicySuccess),
            map((action) => {
                if (action.privacyPolicy) {
                    this.toastService.show('Chỉnh sửa chính sách bảo mật thành công!', 'success');
                }
            })
        ),
        { dispatch: false }
    );

    editPrivacyPolicyFailure$ = createEffect(() =>
        this.actions$.pipe(
            ofType(DetailEditPolicyActions.editPrivacyPolicyFailure),
            map((action) => {
                if (action.error) {
                    this.toastService.show(action.error, 'error');
                }
            })
        ),
        { dispatch: false }
    );

    // ============ term of service =============
    getTermOfServiceDetail$ = createEffect(() =>
        this.actions$.pipe(
            ofType(DetailEditPolicyActions.getTermOfServiceDetail),
            exhaustMap((action) =>
                this.termOfServiceService.getTermOfServiceDetail(action.termOfServiceId).pipe(
                    map((response) => {
                        return DetailEditPolicyActions.getTermOfServiceDetailSuccess({ termOfService: response?.data ?? null });
                    }),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || 'Có lỗi xảy ra khi tải chi tiết điều khoản dịch vụ.';
                        return of(DetailEditPolicyActions.getTermOfServiceDetailFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    editTermOfService$ = createEffect(() =>
        this.actions$.pipe(
            ofType(DetailEditPolicyActions.editTermOfService),
            exhaustMap((action) =>
                this.termOfServiceService.editTermOfService(action.payload).pipe(
                    map((response) => {
                        return DetailEditPolicyActions.editTermOfServiceSuccess({ termOfService: response?.data ?? null });
                    }),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || 'Có lỗi xảy ra khi chỉnh sửa điều khoản dịch vụ.';
                        return of(DetailEditPolicyActions.editTermOfServiceFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    editTermOfServiceSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(DetailEditPolicyActions.editTermOfServiceSuccess),
            map((action) => {
                if (action.termOfService) {
                    this.toastService.show('Chỉnh sửa điều khoản dịch vụ thành công!', 'success');
                }
            })
        ),
        { dispatch: false }
    );

    editTermOfServiceFailure$ = createEffect(() =>
        this.actions$.pipe(
            ofType(DetailEditPolicyActions.editTermOfServiceFailure),
            map((action) => {
                if (action.error) {
                    this.toastService.show(action.error, 'error');
                }
            })
        ),
        { dispatch: false }
    );
}