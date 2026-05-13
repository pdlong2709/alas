import { createFeatureSelector, createSelector } from "@ngrx/store";
import { PolicyManagementState } from "./policy-management.reducer";

export const selectPolicyManagementState = createFeatureSelector<PolicyManagementState>('policyManagement');

// ============ Common ============
export const selectPolicyManagementError = createSelector(
    selectPolicyManagementState,
    (state: PolicyManagementState) => state.error
);

export const selectPolicyDeleteLoading = createSelector(
    selectPolicyManagementState,
    (state: PolicyManagementState) => state.deleteLoading
);

export const selectPolicyPublishLoading = createSelector(
    selectPolicyManagementState,
    (state: PolicyManagementState) => state.publishLoading
);

export const selectPolicyManagementAnyLoading = createSelector(
    selectPolicyManagementState,
    (state: PolicyManagementState) =>
        state.filterPolicyLoading ||
        state.statLoading ||
        state.filterTermsOfServiceLoading ||
        state.termsOfServiceStatLoading ||
        state.deleteLoading ||
        state.publishLoading
);

export const selectPageInfo = createSelector(
    selectPolicyManagementState,
    (state: PolicyManagementState) => state.pageInfo
);

// ============ Privacy Policy ============
export const selectPrivacyPolicies = createSelector(
    selectPolicyManagementState,
    (state: PolicyManagementState) => state.privacyPolicies
);

export const selectPrivacyPolicyStatistics = createSelector(
    selectPolicyManagementState,
    (state: PolicyManagementState) => state.privacyPolicyStatistics
);

// export const selectPrivacyPolicyPageInfo = createSelector(
//     selectPolicyManagementState,
//     (state: PolicyManagementState) => state.pageInfo
// );

export const selectPrivacyPolicyLoading = createSelector(
    selectPolicyManagementState,
    (state: PolicyManagementState) => state.filterPolicyLoading
);

export const selectPrivacyPolicyStatLoading = createSelector(
    selectPolicyManagementState,
    (state: PolicyManagementState) => state.statLoading
);

// ============ Terms Of Service ============
export const selectTermsOfService = createSelector(
    selectPolicyManagementState,
    (state: PolicyManagementState) => state.termsOfService
);

export const selectTermsOfServiceStatistics = createSelector(
    selectPolicyManagementState,
    (state: PolicyManagementState) => state.termsOfServiceStatistics
);

// export const selectTermsOfServicePageInfo = createSelector(
//     selectPolicyManagementState,
//     (state: PolicyManagementState) => state.termsOfServicePageInfo
// );

export const selectTermsOfServiceLoading = createSelector(
    selectPolicyManagementState,
    (state: PolicyManagementState) => state.filterTermsOfServiceLoading
);

export const selectTermsOfServiceStatLoading = createSelector(
    selectPolicyManagementState,
    (state: PolicyManagementState) => state.termsOfServiceStatLoading
);