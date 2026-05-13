import { CreatePrivacyPolicyRequest, CreateTermOfServiceRequest, PrivacyPolicyResponse, TermOfServiceResponse } from "@features/models/privacy-policy.model";
import { createAction, props } from "@ngrx/store";

// ======== privacy policy ========
export const createPrivacyPolicy = createAction(
    '[Create Policy] Create Privacy Policy',
    props<{ payload: CreatePrivacyPolicyRequest }>()
);

export const createPrivacyPolicySuccess = createAction(
    '[Create Policy] Create Privacy Policy Success',
    props<{ privacyPolicy: PrivacyPolicyResponse | null }>()
);

export const createPrivacyPolicyFailure = createAction(
    '[Create Policy] Create Privacy Policy Failure',
    props<{ error: string }>()
);

// ======== term of service ========
export const createTermOfService = createAction(
    '[Create Policy] Create Term Of Service',
    props<{ payload: CreateTermOfServiceRequest }>()
);

export const createTermOfServiceSuccess = createAction(
    '[Create Policy] Create Term Of Service Success',
    props<{ termOfService: TermOfServiceResponse }>()
);

export const createTermOfServiceFailure = createAction(
    '[Create Policy] Create Term Of Service Failure',
    props<{ error: string }>()
);