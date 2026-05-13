import { createReducer, on } from '@ngrx/store';
import { PrivacyPolicy } from '../../../models/privacy-policy.model';
import * as ActionsPolicy from './privacy-policy.action';

export interface PrivacyPolicyState {
  policies: PrivacyPolicy[];
  loading: boolean;
  error: string | null;
}

export const initialState: PrivacyPolicyState = {
  policies: [],
  loading: false,
  error: null
};

export const privacyPolicyReducer = createReducer(
  initialState,

  on(ActionsPolicy.loadPrivacyPolicies, state => ({
    ...state,
    loading: true,
    error: null
  })),

  on(ActionsPolicy.loadPrivacyPoliciesSuccess, (state, { policies }) => ({
    ...state,
    policies,
    loading: false
  })),

  on(ActionsPolicy.loadPrivacyPoliciesFailure, (state, { error }) => ({
    ...state,
    policies: [],
    loading: false,
    error
  })),
  on(ActionsPolicy.filterPrivacyPolicies, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(ActionsPolicy.filterPrivacyPoliciesSuccess, (state, { filteredPolicies }) => ({
    ...state,
    policies: filteredPolicies,
    loading: false
  })),
  on(ActionsPolicy.filterPrivacyPoliciesFailure, (state, { error }) => ({
    ...state,
    policies: [],
    loading: false,
    error
  }))
);
