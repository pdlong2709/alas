import { DeletePrivacyPolicyRequest, DeleteTermOfServiceRequest, FilterPolicyAdminRequest, PrivacyPolicyPagingResponse, PrivacyPolicyStatisticResponse, PublishPrivacyPolicyRequest, PublishTermOfServiceRequest, TermOfServicePagingResponse, TermOfServiceStatisticResponse } from "@features/models/privacy-policy.model";
import { createAction, props } from "@ngrx/store";
import { PageInfo } from "@shared/models/api-response.model";

// ============ Filter Privacy Policy ============
export const filterPrivacyPolicy = createAction(
    "[Policy Management] Filter Privacy Policy",
    props<{ payload: FilterPolicyAdminRequest }>()
);

export const filterPrivacyPolicySuccess = createAction(
    "[Policy Management] Filter Privacy Policy Success",
    props<{ privacyPolicies: PrivacyPolicyPagingResponse[], pageInfo: PageInfo }>()
);

export const filterPrivacyPolicyFailure = createAction(
    "[Policy Management] Filter Privacy Policy Failure",
    props<{ error: string }>()
);

// ============ Get Privacy Policy Statistics ============
export const getPrivacyPolicyStatistics = createAction(
    "[Policy Management] Get Privacy Policy Statistics"
);

export const getPrivacyPolicyStatisticsSuccess = createAction(
    "[Policy Management] Get Privacy Policy Statistics Success",
    props<{ statistics: PrivacyPolicyStatisticResponse | null }>()
);

export const getPrivacyPolicyStatisticsFailure = createAction(
    "[Policy Management] Get Privacy Policy Statistics Failure",
    props<{ error: string }>()
);

// ============ Delete Privacy Policy ============
export const deletePrivacyPolicy = createAction(
    "[Policy Management] Delete Privacy Policy",
    props<{ payload: DeletePrivacyPolicyRequest }>()
);

export const deletePrivacyPolicySuccess = createAction(
    "[Policy Management] Delete Privacy Policy Success",
    props<{ policyId: number }>()
);

export const deletePrivacyPolicyFailure = createAction(
    "[Policy Management] Delete Privacy Policy Failure",
    props<{ error: string }>()
);

// ============ Publish Privacy Policy ============
export const publishPrivacyPolicy = createAction(
    "[Policy Management] Publish Privacy Policy",
    props<{ payload: PublishPrivacyPolicyRequest }>()
);

export const publishPrivacyPolicySuccess = createAction(
    "[Policy Management] Publish Privacy Policy Success",
    props<{ policyId: number }>()
);

export const publishPrivacyPolicyFailure = createAction(
    "[Policy Management] Publish Privacy Policy Failure",
    props<{ error: string }>()
);

// =========== Terms Of Service ============

// ============ Filter Terms Of Service ============
export const filterTermsOfService = createAction(
    "[Policy Management] Filter Terms Of Service",
    props<{ payload: FilterPolicyAdminRequest }>()
);

export const filterTermsOfServiceSuccess = createAction(
    "[Policy Management] Filter Terms Of Service Success",
    props<{ termsOfService: TermOfServicePagingResponse[], pageInfo: PageInfo }>()
);

export const filterTermsOfServiceFailure = createAction(
    "[Policy Management] Filter Terms Of Service Failure",
    props<{ error: string }>()
);

// ============ Get Terms Of Service Statistics ============
export const getTermsOfServiceStatistics = createAction(
    "[Policy Management] Get Terms Of Service Statistics"
);

export const getTermsOfServiceStatisticsSuccess = createAction(
    "[Policy Management] Get Terms Of Service Statistics Success",
    props<{ statistics: TermOfServiceStatisticResponse | null}>()
);

export const getTermsOfServiceStatisticsFailure = createAction(
    "[Policy Management] Get Terms Of Service Statistics Failure",
    props<{ error: string }>()
);

// ============ Delete Terms Of Service ============
export const deleteTermsOfService = createAction(
    "[Policy Management] Delete Terms Of Service",
    props<{ payload: DeleteTermOfServiceRequest }>()
);

export const deleteTermsOfServiceSuccess = createAction(
    "[Policy Management] Delete Terms Of Service Success",
    props<{ termId: number }>()
);

export const deleteTermsOfServiceFailure = createAction(
    "[Policy Management] Delete Terms Of Service Failure",
    props<{ error: string }>()
);

// ============ Publish Terms Of Service ============
export const publishTermsOfService = createAction(
    "[Policy Management] Publish Terms Of Service",
    props<{ payload: PublishTermOfServiceRequest }>()
);

export const publishTermsOfServiceSuccess = createAction(
    "[Policy Management] Publish Terms Of Service Success",
    props<{ termId: number }>()
);

export const publishTermsOfServiceFailure = createAction(
    "[Policy Management] Publish Terms Of Service Failure",
    props<{ error: string }>()
);