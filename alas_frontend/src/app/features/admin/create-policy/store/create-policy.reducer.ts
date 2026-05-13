import { PrivacyPolicyResponse, TermOfServiceResponse } from "@features/models/privacy-policy.model";
import { createReducer, on } from "@ngrx/store";
import * as CreatePolicyActions from "./create-policy.action";

export interface CreatePolicyState {
    loading: boolean;
    error: string | null;
    createdPrivacyPolicy: PrivacyPolicyResponse | null;
    createdTermOfService: TermOfServiceResponse | null;
}

export const initialCreatePolicyState: CreatePolicyState = {
    loading: false,
    error: null,
    createdPrivacyPolicy: null,
    createdTermOfService: null,
}

export const createPolicyReducer = createReducer(
    initialCreatePolicyState,
    on(CreatePolicyActions.createPrivacyPolicy, (state) => ({
        ...state,
        loading: true,
        error: null,
        createdPrivacyPolicy: null,
    })),
    on(CreatePolicyActions.createPrivacyPolicySuccess, (state, { privacyPolicy }) => ({
        ...state,
        loading: false,
        createdPrivacyPolicy: privacyPolicy,
    })),
    on(CreatePolicyActions.createPrivacyPolicyFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error: error,
    })),
    // ============ term of service ============
    on(CreatePolicyActions.createTermOfService, (state) => ({
        ...state,
        loading: true,
        error: null,
        createdTermOfService: null,
    })),
    on(CreatePolicyActions.createTermOfServiceSuccess, (state, { termOfService }) => ({
        ...state,
        loading: false,
        createdTermOfService: termOfService,
    })),
    on(CreatePolicyActions.createTermOfServiceFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error: error,
    }))
);