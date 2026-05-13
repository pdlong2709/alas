import { createAction, props } from "@ngrx/store";
import { NewAccountResponse, UserAccountCreateRequest } from "@features/models/user.model";

export const createAccount = createAction(
	"[Create User] Create Account",
	props<{ payload: UserAccountCreateRequest }>()
);

export const createAccountSuccess = createAction(
	"[Create User] Create Account Success",
	props<{ account: NewAccountResponse | null }>()
);

export const createAccountFailure = createAction(
	"[Create User] Create Account Failure",
	props<{ error: string }>()
);
