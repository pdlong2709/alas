import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of, tap } from 'rxjs';
import { ToastService } from '@shared/components/toast/toast.service';
import { PrecedentService } from '@features/admin/services/precedent.service';
import * as CreatePrecedentActions from './create-precedent.action';

@Injectable()
export class CreatePrecedentEffects {
	private actions$ = inject(Actions);
	private precedentService = inject(PrecedentService);
	private toastService = inject(ToastService);

	createPrecedent$ = createEffect(() =>
		this.actions$.pipe(
			ofType(CreatePrecedentActions.createPrecedent),
			exhaustMap((action) =>
				this.precedentService.createPrecedent(action.payload).pipe(
					map((response) =>
						CreatePrecedentActions.createPrecedentSuccess({ precedent: response.data! })
					),
					catchError((error) => {
						const errorMessage = error?.error?.message || 'Có lỗi khi tạo án lệ.';
						return of(CreatePrecedentActions.createPrecedentFailure({ error: errorMessage }));
					})
				)
			)
		)
	);

	createPrecedentSuccess$ = createEffect(
		() =>
			this.actions$.pipe(
				ofType(CreatePrecedentActions.createPrecedentSuccess),
				tap(() => this.toastService.show('Tạo án lệ thành công!', 'success'))
			),
		{ dispatch: false }
	);

	createPrecedentFailure$ = createEffect(
		() =>
			this.actions$.pipe(
				ofType(CreatePrecedentActions.createPrecedentFailure),
				tap(({ error }) => this.toastService.show(error || 'Tạo án lệ thất bại.', 'error'))
			),
		{ dispatch: false }
	);

	publishCreatedPrecedent$ = createEffect(() =>
		this.actions$.pipe(
			ofType(CreatePrecedentActions.publishCreatedPrecedent),
			exhaustMap((action) =>
				this.precedentService.publishPrecedent(action.payload).pipe(
					map(() =>
						CreatePrecedentActions.publishCreatedPrecedentSuccess({ precedentId: action.payload.precedentId })
					),
					catchError((error) => {
						const errorMessage = error?.error?.message || 'Có lỗi khi publish án lệ.';
						return of(CreatePrecedentActions.publishCreatedPrecedentFailure({ error: errorMessage }));
					})
				)
			)
		)
	);

	publishCreatedPrecedentSuccess$ = createEffect(
		() =>
			this.actions$.pipe(
				ofType(CreatePrecedentActions.publishCreatedPrecedentSuccess),
				tap(() => this.toastService.show('Publish án lệ thành công!', 'success'))
			),
		{ dispatch: false }
	);

	publishCreatedPrecedentFailure$ = createEffect(
		() =>
			this.actions$.pipe(
				ofType(CreatePrecedentActions.publishCreatedPrecedentFailure),
				tap(({ error }) => this.toastService.show(error || 'Publish án lệ thất bại.', 'error'))
			),
		{ dispatch: false }
	);
}
