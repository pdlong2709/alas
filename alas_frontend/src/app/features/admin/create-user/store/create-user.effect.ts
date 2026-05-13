import { inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, exhaustMap, map, of, tap } from "rxjs";
import { UserManagementService } from "../../services/user-management.service";
import * as CreateUserActions from "./create-user.action";
import { ToastService } from "@shared/components/toast/toast.service";

@Injectable()
export class CreateUserEffects {
	private actions$ = inject(Actions);
	private userService = inject(UserManagementService);
    private toastService = inject(ToastService);

	createAccount$ = createEffect(() =>
		this.actions$.pipe(
			ofType(CreateUserActions.createAccount),
			exhaustMap((action) =>
				this.userService.createAccount(action.payload).pipe(
					map((response) =>
						CreateUserActions.createAccountSuccess({ account: response?.data ?? null })
					),
					catchError((error) => {
						const errorMessage = error?.error?.message || "Co loi khi tao tai khoan moi";
						return of(CreateUserActions.createAccountFailure({ error: errorMessage }));
					})
				)
			)
		)
	);

    createAccountSuccess$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CreateUserActions.createAccountSuccess),
            tap(({ account }) => {
                if (account) {
                    this.toastService.show("Tạo tài khoản thành công", "success");
                }
            })
        ),
        { dispatch: false }
    );

    createAccountFailure$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CreateUserActions.createAccountFailure),
            tap(({ error }) => {
                this.toastService.show(error, "error");
            })
        ),
        { dispatch: false }
    );

}
