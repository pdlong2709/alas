import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PrivacyPolicyState } from './privacy-policy.reducer';

export const selectPrivacyPolicyState =
  createFeatureSelector<PrivacyPolicyState>('privacyPolicy');

export const selectPolicies = createSelector(
  selectPrivacyPolicyState,
  state => state.policies
);

export const selectLoading = createSelector(
  selectPrivacyPolicyState,
  state => state.loading
);

export const selectError = createSelector(
  selectPrivacyPolicyState,
  state => state.error
);

export const selectLatestActivePolicy = createSelector(
  selectPolicies,
  policies =>
    policies
      .filter(p => p.status === 'ACTIVE')
      .sort(
        (a, b) =>
          new Date(b.effectiveFrom).getTime() -
          new Date(a.effectiveFrom).getTime()
      )[0] || null
);
