import { PrivacyPolicyPagingResponse, PrivacyPolicyStatisticResponse, TermOfServicePagingResponse, TermOfServiceStatisticResponse } from "@features/models/privacy-policy.model";
import { createReducer, on } from "@ngrx/store";
import { PageInfo } from "@shared/models/api-response.model";
import * as PolicyManagementActions from "./policy-management.action";
import { PolicyStatus } from "@shared/enums/policy.enum";

export interface PolicyManagementState {
    filterPolicyLoading: boolean;
    statLoading: boolean;
    deleteLoading: boolean;
    publishLoading: boolean;
    // terms of service
    filterTermsOfServiceLoading: boolean;
    termsOfServiceStatLoading: boolean;

    privacyPolicies: PrivacyPolicyPagingResponse[];
    privacyPolicyStatistics: PrivacyPolicyStatisticResponse | null;

    termsOfService: TermOfServicePagingResponse[];
    termsOfServiceStatistics: TermOfServiceStatisticResponse | null;

    error: string | null;
    pageInfo: PageInfo | undefined;
    termsOfServicePageInfo: PageInfo | undefined;
}

export const initialPolicyManagementState: PolicyManagementState = {
    filterPolicyLoading: false,
    statLoading: false,
    deleteLoading: false,
    publishLoading: false,
    // terms of service
    filterTermsOfServiceLoading: false,
    termsOfServiceStatLoading: false,
    privacyPolicies: [],
    privacyPolicyStatistics: null,
    error: null,
    pageInfo: undefined,
    termsOfService: [],
    termsOfServiceStatistics: null,
    termsOfServicePageInfo: undefined,
}

export const policyManagementReducer = createReducer(
    initialPolicyManagementState,
    // ============ Filter Privacy Policy ============
    on(PolicyManagementActions.filterPrivacyPolicy, (state) => ({
        ...state,
        filterPolicyLoading: true,
        error: null,
    })),
    on(PolicyManagementActions.filterPrivacyPolicySuccess, (state, { privacyPolicies, pageInfo }) => ({
        ...state,
        privacyPolicies: privacyPolicies,
        pageInfo: pageInfo,
        filterPolicyLoading: false,
    })),
    on(PolicyManagementActions.filterPrivacyPolicyFailure, (state, { error }) => ({
        ...state,
        privacyPolicies: [],
        filterPolicyLoading: false,
        pageInfo: undefined,
        error: error,
    })),

    // ============ Get Privacy Policy Statistics ============
    on(PolicyManagementActions.getPrivacyPolicyStatistics, (state) => ({
        ...state,
        statLoading: true,
        error: null,
    })),
    on(PolicyManagementActions.getPrivacyPolicyStatisticsSuccess, (state, { statistics }) => ({
        ...state,
        privacyPolicyStatistics: statistics,
        statLoading: false,
    })),
    on(PolicyManagementActions.getPrivacyPolicyStatisticsFailure, (state, { error }) => ({
        ...state,
        privacyPolicyStatistics: null,
        error: error,
        statLoading: false,
    })),

    // ============ Delete Privacy Policy ============
    on(PolicyManagementActions.deletePrivacyPolicy, (state) => ({
        ...state,
        deleteLoading: true,
        error: null,
    })),
    on(PolicyManagementActions.deletePrivacyPolicySuccess, (state, { policyId }) => ({
        ...state,
        privacyPolicies: state.privacyPolicies.map(policy => policy.id === policyId ? { ...policy, status: PolicyStatus.DELETED } : policy),
        deleteLoading: false,
    })),
    on(PolicyManagementActions.deletePrivacyPolicyFailure, (state, { error }) => ({
        ...state,
        error: error,
        deleteLoading: false,
    })),

    // ============ Publish Privacy Policy ============
    on(PolicyManagementActions.publishPrivacyPolicy, (state) => ({
        ...state,
        publishLoading: true,
        error: null,
    })),
    on(PolicyManagementActions.publishPrivacyPolicySuccess, (state, { policyId }) => ({
        ...state,
        privacyPolicies: state.privacyPolicies.map(policy => {
            if (policy.id === policyId) {
                return { ...policy, status: PolicyStatus.ACTIVE };
            } else if (policy.status === PolicyStatus.ACTIVE) {
                return { ...policy, status: PolicyStatus.EXPIRED };
            }
            return policy;
        }),
        publishLoading: false,
    })),
    on(PolicyManagementActions.publishPrivacyPolicyFailure, (state, { error }) => ({
        ...state,
        error: error,
        publishLoading: false,
    })),

    // ============ Terms Of Service ============
    // =========== Filter Terms Of Service ============
    on(PolicyManagementActions.filterTermsOfService, (state) => ({
        ...state,
        filterTermsOfServiceLoading: true,
        error: null,
    })),
    on(PolicyManagementActions.filterTermsOfServiceSuccess, (state, { termsOfService, pageInfo }) => ({
        ...state,
        termsOfService: termsOfService,
        pageInfo: pageInfo,
        filterTermsOfServiceLoading: false,
    })),
    on(PolicyManagementActions.filterTermsOfServiceFailure, (state, { error }) => ({
        ...state,
        termsOfService: [],
        filterTermsOfServiceLoading: false,
        pageInfo: undefined,
        error: error,
    })),

    // ============ Get Terms Of Service Statistics ============
    on(PolicyManagementActions.getTermsOfServiceStatistics, (state) => ({
        ...state,
        termsOfServiceStatLoading: true,
        error: null,
    })),
    on(PolicyManagementActions.getTermsOfServiceStatisticsSuccess, (state, { statistics }) => ({
        ...state,
        termsOfServiceStatistics: statistics,
        termsOfServiceStatLoading: false,
    })),
    on(PolicyManagementActions.getTermsOfServiceStatisticsFailure, (state, { error }) => ({
        ...state,
        termsOfServiceStatistics: null,
        error: error,
        termsOfServiceStatLoading: false,
    })),

    // ============ Delete Terms Of Service ============
    on(PolicyManagementActions.deleteTermsOfService, (state) => ({
        ...state,
        deleteLoading: true,
        error: null,
    })),
    on(PolicyManagementActions.deleteTermsOfServiceSuccess, (state, { termId }) => ({
        ...state,
        termsOfService: state.termsOfService.map(term => term.id === termId ? { ...term, status: PolicyStatus.DELETED } : term),
        deleteLoading: false,
    })),
    on(PolicyManagementActions.deleteTermsOfServiceFailure, (state, { error }) => ({
        ...state,
        error: error,
        deleteLoading: false,
    })),

    // ============ Publish Terms Of Service ============
    on(PolicyManagementActions.publishTermsOfService, (state) => ({
        ...state,
        publishLoading: true,
        error: null,
    })),
    on(PolicyManagementActions.publishTermsOfServiceSuccess, (state, { termId }) => ({
        ...state,
        termsOfService: state.termsOfService.map(term => {
            if (term.id === termId) {
                return { ...term, status: PolicyStatus.ACTIVE };
            } else if (term.status === PolicyStatus.ACTIVE) {
                return { ...term, status: PolicyStatus.EXPIRED };
            }
            return term;
        }),
        publishLoading: false,
    })),
    on(PolicyManagementActions.publishTermsOfServiceFailure, (state, { error }) => ({
        ...state,
        error: error,
        publishLoading: false,
    }))
);