import { createReducer, on } from '@ngrx/store';
import { LegalDocument, DocumentHierarchyResponse } from '../../../models/legal-document.model';
import { Page } from '@shared/models/api-response.model';
import * as LegalDocumentActions from './legal-document.action';

export interface LegalDocumentState {
  documents: Page<LegalDocument> | null;
  loading: boolean;
  error: string | null;
  hierarchy: DocumentHierarchyResponse | null;
  hierarchyLoading: boolean;
  hierarchyError: string | null;
  filterError: string | null;
}

export const initialState: LegalDocumentState = {
  documents: null,
  loading: false,
  error: null,
  hierarchy: null,
  hierarchyLoading: false,
  hierarchyError: null,
  filterError: null,
};

export const legalDocumentReducer = createReducer(
  initialState,

  on(LegalDocumentActions.loadLegalDocuments, state => ({
    ...state,
    loading: true,
    error: null
  })),

  on(LegalDocumentActions.loadLegalDocumentsSuccess, (state, { documents }) => ({
    ...state,
    documents,
    loading: false
  })),

  on(LegalDocumentActions.loadLegalDocumentsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  on(LegalDocumentActions.loadDocumentHierarchy, state => ({
    ...state,
    hierarchyLoading: true,
    hierarchyError: null
  })),

  on(LegalDocumentActions.loadDocumentHierarchySuccess, (state, { hierarchy }) => ({
    ...state,
    hierarchy,
    hierarchyLoading: false
  })),

  on(LegalDocumentActions.loadDocumentHierarchyFailure, (state, { error }) => ({
    ...state,
    hierarchyLoading: false,
    hierarchyError: error
  })),

  // ==== Filter Legal Document Reducers ====
  on(LegalDocumentActions.filterLegalDocument, state => ({
    ...state,
    loading: true,
    filterError: null
  })),
  on(LegalDocumentActions.filterLegalDocumentSuccess, (state, { documents }) => ({
    ...state,
    documents,
    loading: false
  })),
  on(LegalDocumentActions.filterLegalDocumentFailure, (state, { error }) => ({
    ...state,
    documents: null,
    loading: false,
    filterError: error,
  }))
);