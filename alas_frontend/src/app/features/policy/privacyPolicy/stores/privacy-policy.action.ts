import { createAction, props } from '@ngrx/store';
import { PrivacyPolicy } from '../../../models/privacy-policy.model';

export const loadPrivacyPolicies = createAction(
  '[Privacy Policy] Load',
  props<{ status: 'ACTIVE' | 'INACTIVE' }>()
);

export const loadPrivacyPoliciesSuccess = createAction(
  '[Privacy Policy] Load Success',
  props<{ policies: PrivacyPolicy[] }>()
);

export const loadPrivacyPoliciesFailure = createAction(
  '[Privacy Policy] Load Failure',
  props<{ error: string }>()
);

export const filterPrivacyPolicies = createAction(
  '[Privacy Policy] Filter',
  props<{ searchTerm: string }>()
);

export const filterPrivacyPoliciesSuccess = createAction(
  '[Privacy Policy] Filter Success',
  props<{ filteredPolicies: PrivacyPolicy[] }>()
);

export const filterPrivacyPoliciesFailure = createAction(
  '[Privacy Policy] Filter Failure',
  props<{ error: string }>()
);