import { inject, Injectable } from "@angular/core";
import { PolicyService } from "@features/admin/services/policy.service";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { ToastService } from "@shared/components/toast/toast.service";
import * as PolicyManagementActions from "./policy-management.action";
import { catchError, exhaustMap, map, of, tap } from "rxjs";
import { PageInfo } from "@shared/models/api-response.model";
import { TermOfServiceService } from "@features/admin/services/term-of-service.service";

@Injectable()
export class PolicyManagementEffects {
    private actions$ = inject(Actions);
    private policyService = inject(PolicyService);
    private termOfServiceService = inject(TermOfServiceService);
    private toastService = inject(ToastService);

    // ====== Privacy Policy ======

    filterPrivacyPoliciesAdmin$ = createEffect(() =>
        this.actions$.pipe(
            ofType(PolicyManagementActions.filterPrivacyPolicy),
            exhaustMap((action) =>
                this.policyService.filterPrivacyPoliciesAdmin(action.payload).pipe(
                    map(response => {
                        const responseData = response.data;
                        const privacyPolicies = responseData?.content ?? [];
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
                        return PolicyManagementActions.filterPrivacyPolicySuccess({ privacyPolicies: privacyPolicies, pageInfo });
                    }),
                    catchError(error => {
                        const errorMessage = error?.error?.message || "Có lỗi khi tìm chính sách bảo mật";
                        return of(PolicyManagementActions.filterPrivacyPolicyFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    getPrivacyPolicyStatistics$ = createEffect(() =>
        this.actions$.pipe(
            ofType(PolicyManagementActions.getPrivacyPolicyStatistics),
            exhaustMap(() =>
                this.policyService.getPrivacyPolicyStatistics().pipe(
                    map(response => {
                        return PolicyManagementActions.getPrivacyPolicyStatisticsSuccess({ statistics: response?.data ?? null });
                    }),
                    catchError(error => {
                        const errorMessage = error?.error?.message || "Có lỗi khi lấy thống kê chính sách bảo mật";
                        return of(PolicyManagementActions.getPrivacyPolicyStatisticsFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    // ====== Publish Privacy Policy ======
    publishPrivacyPolicy$ = createEffect(() =>
        this.actions$.pipe(
            ofType(PolicyManagementActions.publishPrivacyPolicy),
            exhaustMap((action) =>
                this.policyService.publishPrivacyPolicy(action.payload).pipe(
                    map(response => {
                        return PolicyManagementActions.publishPrivacyPolicySuccess({ policyId: action.payload.privacyPolicyId });
                    }),
                    catchError(error => {
                        const errorMessage = error?.error?.message || "Có lỗi khi xuất bản chính sách bảo mật";
                        this.toastService.show(errorMessage, 'error');
                        return of(PolicyManagementActions.publishPrivacyPolicyFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    publishPrivacyPolicySuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(PolicyManagementActions.publishPrivacyPolicySuccess),
            tap((action) => {
                this.toastService.show("Xuất bản chính sách bảo mật thành công", 'success');
            }),
            map(() => PolicyManagementActions.getPrivacyPolicyStatistics())
        )
    );

    // ====== Delete Privacy Policy ======
    deletePrivacyPolicy$ = createEffect(() =>
        this.actions$.pipe(
            ofType(PolicyManagementActions.deletePrivacyPolicy),
            exhaustMap((action) =>
                this.policyService.deletePrivacyPolicy(action.payload).pipe(
                    map(response => {
                        return PolicyManagementActions.deletePrivacyPolicySuccess({ policyId: action.payload.privacyPolicyId });
                    }),
                    catchError(error => {
                        const errorMessage = error?.error?.message || "Có lỗi khi xóa chính sách bảo mật";
                        this.toastService.show(errorMessage, 'error');
                        return of(PolicyManagementActions.deletePrivacyPolicyFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    deletePrivacyPolicySuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(PolicyManagementActions.deletePrivacyPolicySuccess),
            tap((action) => {
                this.toastService.show("Xóa chính sách bảo mật thành công", 'success');
            }),
            map(() => PolicyManagementActions.getPrivacyPolicyStatistics())
        )
    );

    // ===== Terms of Service ======

    filterTermsOfServiceAdmin$ = createEffect(() =>
        this.actions$.pipe(
            ofType(PolicyManagementActions.filterTermsOfService),
            exhaustMap((action) =>
                this.termOfServiceService.filterTermsOfServiceAdmin(action.payload).pipe(
                    map(response => {
                        const responseData = response.data;
                        const termsOfService = responseData?.content ?? [];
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
                        return PolicyManagementActions.filterTermsOfServiceSuccess({ termsOfService, pageInfo });
                    }),
                    catchError(error => {
                        const errorMessage = error?.error?.message || "Có lỗi khi tìm điều khoản dịch vụ";
                        return of(PolicyManagementActions.filterTermsOfServiceFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );
    
    getTermOfServiceStatistics$ = createEffect(() =>
        this.actions$.pipe(
            ofType(PolicyManagementActions.getTermsOfServiceStatistics),
            exhaustMap(() =>
                this.termOfServiceService.getTermOfServiceStatistics().pipe(
                    map(response => {
                        return PolicyManagementActions.getTermsOfServiceStatisticsSuccess({ statistics: response?.data ?? null });
                    }),
                    catchError(error => {
                        const errorMessage = error?.error?.message || "Có lỗi khi lấy thống kê điều khoản dịch vụ";
                        return of(PolicyManagementActions.getTermsOfServiceStatisticsFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    // ====== Publish Terms Of Service ======
    publishTermsOfService$ = createEffect(() =>
        this.actions$.pipe(
            ofType(PolicyManagementActions.publishTermsOfService),
            exhaustMap((action) =>
                this.termOfServiceService.publishTermOfService(action.payload).pipe(
                    map(response => {
                        return PolicyManagementActions.publishTermsOfServiceSuccess({ termId: action.payload.termOfServiceId });
                    }),
                    catchError(error => {
                        const errorMessage = error?.error?.message || "Có lỗi khi xuất bản điều khoản dịch vụ";
                        this.toastService.show(errorMessage, 'error');
                        return of(PolicyManagementActions.publishTermsOfServiceFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    publishTermsOfServiceSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(PolicyManagementActions.publishTermsOfServiceSuccess),
            tap((action) => {
                this.toastService.show("Xuất bản điều khoản dịch vụ thành công", 'success');
            }),
            map(() => PolicyManagementActions.getTermsOfServiceStatistics())
        )
    );

    // ====== Delete Terms Of Service ======
    deleteTermsOfService$ = createEffect(() =>
        this.actions$.pipe(
            ofType(PolicyManagementActions.deleteTermsOfService),
            exhaustMap((action) =>
                this.termOfServiceService.deleteTermOfService(action.payload).pipe(
                    map(response => {
                        return PolicyManagementActions.deleteTermsOfServiceSuccess({ termId: action.payload.termOfServiceId });
                    }),
                    catchError(error => {
                        const errorMessage = error?.error?.message || "Có lỗi khi xóa điều khoản dịch vụ";
                        this.toastService.show(errorMessage, 'error');
                        return of(PolicyManagementActions.deleteTermsOfServiceFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );
}