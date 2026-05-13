import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DocumentRelationshipState } from './document-relationship.reducer';

export const selectDocumentRelationshipState =
  createFeatureSelector<DocumentRelationshipState>('documentRelationship');

export const selectDocuments = createSelector(
  selectDocumentRelationshipState,
  (state) => state.documents,
);
export const selectDocumentsLoading = createSelector(
  selectDocumentRelationshipState,
  (state) => state.isLoadingDocuments,
);
export const selectDocumentsError = createSelector(
  selectDocumentRelationshipState,
  (state) => state.documentsError,
);
export const selectSelectedDocument = createSelector(
  selectDocumentRelationshipState,
  (state) => state.selectedDocument,
);
export const selectRelationships = createSelector(
  selectDocumentRelationshipState,
  (state) => state.relationships,
);
export const selectParents = createSelector(
  selectRelationships,
  (r) => r?.parents || [],
);
export const selectChildren = createSelector(
  selectRelationships,
  (r) => r?.children || [],
);
export const selectRelationshipsLoading = createSelector(
  selectDocumentRelationshipState,
  (state) => state.isLoadingRelationships,
);
export const selectRelationshipsError = createSelector(
  selectDocumentRelationshipState,
  (state) => state.relationshipsError,
);
export const selectIsSubmitting = createSelector(
  selectDocumentRelationshipState,
  (state) => state.isSubmitting,
);
export const selectSubmitError = createSelector(
  selectDocumentRelationshipState,
  (state) => state.submitError,
);
export const selectIsLoading = createSelector(
  selectDocumentsLoading,
  selectRelationshipsLoading,
  (a, b) => a || b,
);
export const selectError = createSelector(
  selectDocumentsError,
  selectRelationshipsError,
  (a, b) => a || b,
);
