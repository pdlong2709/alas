import { EditPrivacyPolicyRequest, EditTermOfServiceRequest, PrivacyPolicy, TermOfServiceResponse } from "@features/models/privacy-policy.model";
import { createAction, props } from "@ngrx/store";

// ======== privacy policy detail ========
export const getPrivacyPolicyDetail = createAction(
    '[Detail Edit Policy] Get Privacy Policy Detail',
    props<{privacyPolicyId: number}>()
);

export const getPrivacyPolicyDetailSuccess = createAction(
    '[Detail Edit Policy] Get Privacy Policy Detail Success',
    props<{ privacyPolicy: PrivacyPolicy | null}>() 
);

export const getPrivacyPolicyDetailFailure = createAction(
    '[Detail Edit Policy] Get Privacy Policy Detail Failure',
    props<{ error: string }>()
);

export const editPrivacyPolicy = createAction(
    '[Detail Edit Policy] Edit Privacy Policy',
    props<{payload: EditPrivacyPolicyRequest}>()
);

export const editPrivacyPolicySuccess = createAction(
    '[Detail Edit Policy] Edit Privacy Policy Success',
    props<{ privacyPolicy: PrivacyPolicy | null }>()
);

export const editPrivacyPolicyFailure = createAction(
    '[Detail Edit Policy] Edit Privacy Policy Failure',
    props<{ error: string }>()
);

// ======== term of service detail ========
export const getTermOfServiceDetail = createAction(
    "[Detail Edit Policy] Get Term Of Service Detail",
    props<{ termOfServiceId: number }>()
);

export const getTermOfServiceDetailSuccess = createAction(
    "[Detail Edit Policy] Get Term Of Service Detail Success",
    props<{ termOfService: TermOfServiceResponse | null }>()
);

export const getTermOfServiceDetailFailure = createAction(
    "[Detail Edit Policy] Get Term Of Service Detail Failure",
    props<{ error: string }>()
);

export const editTermOfService = createAction(
    '[Detail Edit Policy] Edit Term Of Service',
    props<{ payload: EditTermOfServiceRequest }>()
);

export const editTermOfServiceSuccess = createAction(
    '[Detail Edit Policy] Edit Term Of Service Success',
    props<{ termOfService: TermOfServiceResponse | null }>()
);

export const editTermOfServiceFailure = createAction(
    '[Detail Edit Policy] Edit Term Of Service Failure',
    props<{ error: string }>()
);