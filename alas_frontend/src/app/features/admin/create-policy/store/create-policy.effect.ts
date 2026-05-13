import { inject, Injectable } from "@angular/core";
import { PolicyService } from "@features/admin/services/policy.service";
import { TermOfServiceService } from "@features/admin/services/term-of-service.service";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { ToastService } from "@shared/components/toast/toast.service";
import * as CreatePolicyActions from "./create-policy.action";
import { catchError, exhaustMap, map, of } from "rxjs";

@Injectable()
export class CreatePolicyEffects {
    private policyService = inject(PolicyService);
    private termOfServiceService = inject(TermOfServiceService);
    private actions$ = inject(Actions);
    private toastService = inject(ToastService);

    createPrivacyPolicy$ = createEffect(() => 
        this.actions$.pipe(
            ofType(CreatePolicyActions.createPrivacyPolicy),
            exhaustMap((action) => 
                this.policyService.createPrivacyPolicy(action.payload).pipe(
                    map((response) => {
                        return CreatePolicyActions.createPrivacyPolicySuccess({ privacyPolicy: response?.data ?? null });
                    }),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || 'Có lỗi xảy ra khi tạo chính sách bảo mật.';
                        return of(CreatePolicyActions.createPrivacyPolicyFailure({ error: errorMessage }))
                    })
                )
            )
        )
    );

    createPrivacyPolicySuccess$ = createEffect(() => 
        this.actions$.pipe(
            ofType(CreatePolicyActions.createPrivacyPolicySuccess),
            map((action) => {
                if (action.privacyPolicy) {
                    this.toastService.show('Tạo chính sách bảo mật thành công!', 'success');
                }
            })
        ),
        { dispatch: false }
    );

    createPrivacyPolicyFailure$ = createEffect(() => 
        this.actions$.pipe(
            ofType(CreatePolicyActions.createPrivacyPolicyFailure),
            map((action) => {
                if (action.error) {
                    this.toastService.show(action.error, 'error');
                }
            })
        ),
        { dispatch: false }
    );

    // ============ term of service =============

    createTermOfService$ = createEffect(() => 
        this.actions$.pipe(
            ofType(CreatePolicyActions.createTermOfService),
            exhaustMap((action) => 
                this.termOfServiceService.createTermOfService(action.payload).pipe(
                    map((response) => {
                        return CreatePolicyActions.createTermOfServiceSuccess({ termOfService: response?.data! });
                    }),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || 'Có lỗi xảy ra khi tạo điều khoản dịch vụ.';
                        return of(CreatePolicyActions.createTermOfServiceFailure({ error: errorMessage }))
                    })
                )
            )
        )
    );

    createTermOfServiceSuccess$ = createEffect(() => 
        this.actions$.pipe(
            ofType(CreatePolicyActions.createTermOfServiceSuccess),
            map((action) => {
                if (action.termOfService) {
                    this.toastService.show('Tạo điều khoản dịch vụ thành công!', 'success');
                }
            })
        ),
        { dispatch: false }
    );

    createTermOfServiceFailure$ = createEffect(() => 
        this.actions$.pipe(
            ofType(CreatePolicyActions.createTermOfServiceFailure),
            map((action) => {
                if (action.error) {
                    this.toastService.show(action.error, 'error');
                }
            })
        ),
        { dispatch: false }
    );
}