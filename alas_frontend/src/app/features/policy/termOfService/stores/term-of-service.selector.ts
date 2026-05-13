import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TermOfServiceState } from './term-of-service.reducer';

export const selectTermOfServiceState =
  createFeatureSelector<TermOfServiceState>('termOfService');

export const selectServices = createSelector(
  selectTermOfServiceState,
  state => state.services
);

export const selectLoading = createSelector(
  selectTermOfServiceState,
  state => state.loading
);

export const selectError = createSelector(
  selectTermOfServiceState,
  state => state.error
);

export const selectLatestActiveService = createSelector(
  selectServices,
  services =>
    services
      .filter(p => p.status === 'ACTIVE')
      .sort(
        (a, b) =>
          new Date(b.effectiveFrom).getTime() -
          new Date(a.effectiveFrom).getTime()
      )[0] || null
);