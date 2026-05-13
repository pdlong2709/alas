import { createFeatureSelector, createSelector } from "@ngrx/store";
import { CreateUserState } from "./create-user.reducer";

export const selectCreateUserState = createFeatureSelector<CreateUserState>('createUser');

export const selectCreateAccountLoading = createSelector(
    selectCreateUserState,
    (state) => state.createAccountLoading
)

export const selectCreatedAccount = createSelector(
    selectCreateUserState,
    (state) => state.createdAccount
)