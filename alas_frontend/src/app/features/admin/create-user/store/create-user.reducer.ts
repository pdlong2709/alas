import { createReducer, on } from "@ngrx/store";
import { NewAccountResponse } from "@features/models/user.model";
import * as CreateUserActions from "./create-user.action";

export interface CreateUserState {
	createAccountLoading: boolean;
	createdAccount: NewAccountResponse | null;
	error: string | null;
}

export const initialCreateUserState: CreateUserState = {
	createAccountLoading: false,
	createdAccount: null,
	error: null,
};

export const createUserReducer = createReducer(
	initialCreateUserState,
	on(CreateUserActions.createAccount, (state) => ({
		...state,
		createAccountLoading: true,
		createdAccount: null,
		error: null,
	})),
	on(CreateUserActions.createAccountSuccess, (state, { account }) => ({
		...state,
		createAccountLoading: false,
		createdAccount: account,
	})),
	on(CreateUserActions.createAccountFailure, (state, { error }) => ({
		...state,
		createAccountLoading: false,
		createdAccount: null,
		error,
	}))
);
