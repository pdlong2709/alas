import { createFeatureSelector, createSelector } from "@ngrx/store";
import { registerState } from "./register.reducer";

export const selectRegisterState = createFeatureSelector<registerState>('register');

export const selectIsLoading = createSelector(
    selectRegisterState,
    (state: registerState) => state.isLoading
);

export const selectErrorMessage = createSelector(
    selectRegisterState,
    (state: registerState) => state.errorMessage
);

export const selectIsOtpVerifySection = createSelector(
    selectRegisterState,
    (state: registerState) => state.isOtpVerifySection
);

export const selectVerifyOtpState = createSelector(
    selectRegisterState,
    (state: registerState) => state.verifyOtpState
);