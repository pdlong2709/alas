import { PrivacyPolicy, TermOfServiceResponse } from "@features/models/privacy-policy.model";
import { createReducer, on } from "@ngrx/store";
import * as DetailEditPolicyActions from "./detail-edit-policy.action";

export interface DetailEditPolicyState {
    getDetailLoading: boolean;
    getDetailError: string | null;
    privacyPolicyDetail: PrivacyPolicy | null;
    termOfServiceDetail: TermOfServiceResponse | null;
    editLoading: boolean;
    editError: string | null;
}

export const initialDetailEditPolicyState: DetailEditPolicyState = {
    getDetailLoading: false,
    getDetailError: null,
    privacyPolicyDetail: null,
    termOfServiceDetail: null,
    editLoading: false,
    editError: null,
}

export const detailEditPolicyReducer = createReducer(
    initialDetailEditPolicyState,
    // ============ privacy policy detail ============
    on(DetailEditPolicyActions.getPrivacyPolicyDetail, (state) => ({
        ...state,
        getDetailLoading: true,
        getDetailError: null,
        privacyPolicyDetail: null,
    })),
    on(DetailEditPolicyActions.getPrivacyPolicyDetailSuccess, (state, { privacyPolicy }) => ({
        ...state,
        getDetailLoading: false,
        privacyPolicyDetail: privacyPolicy,
    })),
    on(DetailEditPolicyActions.getPrivacyPolicyDetailFailure, (state, { error }) => ({
        ...state,
        getDetailLoading: false,
        getDetailError: error,
    })),

    // ============ edit privacy policy ============
    on(DetailEditPolicyActions.editPrivacyPolicy, (state) => ({
        ...state,
        editLoading: true,
        editError: null,
    })),
    on(DetailEditPolicyActions.editPrivacyPolicySuccess, (state, { privacyPolicy }) => ({
        ...state,
        editLoading: false,
        privacyPolicyDetail: privacyPolicy,
    })),
    on(DetailEditPolicyActions.editPrivacyPolicyFailure, (state, { error }) => ({
        ...state,
        editLoading: false,
        editError: error,
    })),

    // ============ term of service detail ============
    on(DetailEditPolicyActions.getTermOfServiceDetail, (state) => ({
        ...state,
        getDetailLoading: true,
        getDetailError: null,
        termOfServiceDetail: null,
    })),
    on(DetailEditPolicyActions.getTermOfServiceDetailSuccess, (state, { termOfService }) => ({
        ...state,
        getDetailLoading: false,
        termOfServiceDetail: termOfService,
    })),
    on(DetailEditPolicyActions.getTermOfServiceDetailFailure, (state, { error }) => ({
        ...state,
        getDetailLoading: false,
        getDetailError: error,
    })),

    // ============ edit term of service ============
    on(DetailEditPolicyActions.editTermOfService, (state) => ({
        ...state,
        editLoading: true,
        editError: null,
    })),
    on(DetailEditPolicyActions.editTermOfServiceSuccess, (state, { termOfService }) => ({
        ...state,
        editLoading: false,
        termOfServiceDetail: termOfService,
    })),
    on(DetailEditPolicyActions.editTermOfServiceFailure, (state, { error }) => ({
        ...state,
        editLoading: false,
        editError: error,
    }))
)