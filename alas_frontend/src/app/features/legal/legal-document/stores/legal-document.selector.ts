import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LegalDocumentState } from './legal-document.reducer';

export const selectLegalDocumentState =
  createFeatureSelector<LegalDocumentState>('legalDocument');

export const selectLegalDocumentsPage = createSelector(
  selectLegalDocumentState,
  state => state.documents
);

export const selectLegalDocuments = createSelector(
  selectLegalDocumentState,
  state => state.documents?.content || []
);

export const selectLoading = createSelector(
  selectLegalDocumentState,
  state => state.loading
);

export const selectError = createSelector(
  selectLegalDocumentState,
  state => state.error
);

export const selectValidDocuments = createSelector(
  selectLegalDocuments,
  documents => documents.filter(doc => doc.documentStatus === 'VALID')
);

export const selectDocumentHierarchy = createSelector(
  selectLegalDocumentState,
  state => state.hierarchy
);

export const selectHierarchyLoading = createSelector(
  selectLegalDocumentState,
  state => state.hierarchyLoading
);

export const selectHierarchyError = createSelector(
  selectLegalDocumentState,
  state => state.hierarchyError
);

export const selectFilterError = createSelector(
  selectLegalDocumentState,
  state => state.filterError
);