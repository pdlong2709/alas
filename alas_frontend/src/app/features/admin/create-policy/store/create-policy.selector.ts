import { createFeatureSelector, createSelector } from "@ngrx/store";
import { CreatePolicyState } from "./create-policy.reducer";

export const createPolicySelector = createFeatureSelector<CreatePolicyState>('createPolicy');

export const selectCreatePolicyLoading = createSelector(
    createPolicySelector,
    (state: CreatePolicyState) => state.loading
);

export const selectCreatePolicyError = createSelector(
    createPolicySelector,
    (state: CreatePolicyState) => state.error
);

export const selectCreatedPrivacyPolicy = createSelector(
    createPolicySelector,
    (state: CreatePolicyState) => state.createdPrivacyPolicy
);

export const selectCreatedTermOfService = createSelector(
    createPolicySelector,
    (state: CreatePolicyState) => state.createdTermOfService
);