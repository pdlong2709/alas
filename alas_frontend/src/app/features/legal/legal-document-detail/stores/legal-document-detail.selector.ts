import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LegalDocumentDetailState } from './legal-document-detail.reducer';

export const selectLegalDocumentDetailState =
  createFeatureSelector<LegalDocumentDetailState>('legalDocumentDetail');

export const selectLegalDocumentDetail = createSelector(
  selectLegalDocumentDetailState,
  state => state.document
);

export const selectLoading = createSelector(
  selectLegalDocumentDetailState,
  state => state.loading
);

export const selectError = createSelector(
  selectLegalDocumentDetailState,
  state => state.error
);