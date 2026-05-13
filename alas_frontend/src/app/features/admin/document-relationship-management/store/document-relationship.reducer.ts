import { createReducer, on } from '@ngrx/store';
import { DocumentHierarchyData } from '@features/models/document-relationship.model';
import { LegalDocument } from '@features/models/legal-document.model';
import * as DocumentRelationshipActions from './document-relationship.action';

export interface DocumentRelationshipState {
  documents: LegalDocument[];
  selectedDocument: LegalDocument | null;
  relationships: DocumentHierarchyData | null;
  isLoadingDocuments: boolean;
  isLoadingRelationships: boolean;
  isSubmitting: boolean;
  documentsError: string | null;
  relationshipsError: string | null;
  submitError: string | null;
}

export const initialState: DocumentRelationshipState = {
  documents: [],
  selectedDocument: null,
  relationships: null,
  isLoadingDocuments: false,
  isLoadingRelationships: false,
  isSubmitting: false,
  documentsError: null,
  relationshipsError: null,
  submitError: null,
};

export const documentRelationshipReducer = createReducer(
  initialState,
  on(DocumentRelationshipActions.loadDocuments, (state) => ({
    ...state,
    isLoadingDocuments: true,
    documentsError: null,
  })),
  on(
    DocumentRelationshipActions.loadDocumentsSuccess,
    (state, { documents }) => ({
      ...state,
      isLoadingDocuments: false,
      documents,
      documentsError: null,
    }),
  ),
  on(DocumentRelationshipActions.loadDocumentsFailure, (state, { error }) => ({
    ...state,
    isLoadingDocuments: false,
    documentsError: error,
  })),

  on(DocumentRelationshipActions.loadRelationships, (state) => ({
    ...state,
    isLoadingRelationships: true,
    relationshipsError: null,
  })),
  on(
    DocumentRelationshipActions.loadRelationshipsSuccess,
    (state, { relationships }) => ({
      ...state,
      isLoadingRelationships: false,
      relationships,
      relationshipsError: null,
    }),
  ),
  on(
    DocumentRelationshipActions.loadRelationshipsFailure,
    (state, { error }) => ({
      ...state,
      isLoadingRelationships: false,
      relationshipsError: error,
    }),
  ),

  on(DocumentRelationshipActions.createRelationship, (state) => ({
    ...state,
    isSubmitting: true,
    submitError: null,
  })),
  on(DocumentRelationshipActions.createRelationshipSuccess, (state) => ({
    ...state,
    isSubmitting: false,
  })),
  on(
    DocumentRelationshipActions.createRelationshipFailure,
    (state, { error }) => ({
      ...state,
      isSubmitting: false,
      submitError: error,
    }),
  ),

  on(DocumentRelationshipActions.updateRelationship, (state) => ({
    ...state,
    isSubmitting: true,
    submitError: null,
  })),
  on(DocumentRelationshipActions.updateRelationshipSuccess, (state) => ({
    ...state,
    isSubmitting: false,
  })),
  on(
    DocumentRelationshipActions.updateRelationshipFailure,
    (state, { error }) => ({
      ...state,
      isSubmitting: false,
      submitError: error,
    }),
  ),

  on(DocumentRelationshipActions.deleteRelationship, (state) => ({
    ...state,
    isSubmitting: true,
    submitError: null,
  })),
  on(
    DocumentRelationshipActions.deleteRelationshipSuccess,
    (state, { relationshipId }) => ({
      ...state,
      isSubmitting: false,
      relationships: state.relationships
        ? {
            ...state.relationships,
            parents: state.relationships.parents.filter(
              (r) => r.id !== relationshipId,
            ),
            children: state.relationships.children.filter(
              (r) => r.id !== relationshipId,
            ),
          }
        : null,
    }),
  ),
  on(
    DocumentRelationshipActions.deleteRelationshipFailure,
    (state, { error }) => ({
      ...state,
      isSubmitting: false,
      submitError: error,
    }),
  ),

  on(DocumentRelationshipActions.selectDocument, (state, { document }) => ({
    ...state,
    selectedDocument: document,
    relationships: null,
    relationshipsError: null,
  })),
  on(DocumentRelationshipActions.resetState, () => initialState),
);
