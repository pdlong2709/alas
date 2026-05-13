import { inject, Injectable } from "@angular/core";
import { PrecedentService } from "@features/admin/services/precedent.service";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { ToastService } from "@shared/components/toast/toast.service";
import * as DetailEditPrecedentActions from './detail-edit-precedent.action';
import { catchError, exhaustMap, map, of, tap } from "rxjs";

@Injectable()
export class DetailEditPrecedentEffect {
    private action$ = inject(Actions);
    private precedentService = inject(PrecedentService);
    private toastService = inject(ToastService);

    getPrecedentDetail$ = createEffect(() =>
        this.action$.pipe(
            ofType(DetailEditPrecedentActions.getPrecedentDetail),
            exhaustMap((action) => (
                this.precedentService.getPrecedentDetail(action.precedentId).pipe(
                    map((response) => {
                        return DetailEditPrecedentActions.getPrecedentDetailSuccess({ precedent: response.data ?? null });
                    }),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || 'Có lỗi khi lấy chi tiết án lệ.';
                        return of(DetailEditPrecedentActions.getPrecedentDetailFailure({ error: errorMessage }));
                    })
                )
            ))
        )
    );

    editPrecedent$ = createEffect(() => 
        this.action$.pipe(
            ofType(DetailEditPrecedentActions.editPrecedent),
            exhaustMap((action) => 
                this.precedentService.editPrecedent(action.payload).pipe(
                    map((response) => DetailEditPrecedentActions.editPrecedentSuccess({ precedent: response.data ?? null })),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || 'Có lỗi khi chỉnh sửa án lệ.';
                        return of(DetailEditPrecedentActions.editPrecedentFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    editPrecedentSuccess$ = createEffect(() =>
        this.action$.pipe(
            ofType(DetailEditPrecedentActions.editPrecedentSuccess),
            tap(() => this.toastService.show('Chỉnh sửa án lệ thành công!', 'success'))
        ),
        { dispatch: false }
    );

    editPrecedentFailure$ = createEffect(() =>
        this.action$.pipe(
            ofType(DetailEditPrecedentActions.editPrecedentFailure),
            tap(({ error }) => this.toastService.show(error || 'Chỉnh sửa án lệ thất bại.', 'error'))
        ),
        { dispatch: false }
    );
}