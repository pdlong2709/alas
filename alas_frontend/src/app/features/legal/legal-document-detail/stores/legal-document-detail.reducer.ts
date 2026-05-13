import { createReducer, on } from '@ngrx/store';
import { DocumentInfo } from '../../../models/legal-document-detail.model';
import * as LegalDocumentDetailActions from './legal-document-detail.action';

export interface LegalDocumentDetailState {
  document: DocumentInfo | null;
  loading: boolean;
  error: string | null;
}

export const initialState: LegalDocumentDetailState = {
  document: null,
  loading: false,
  error: null
};

export const legalDocumentDetailReducer = createReducer(
  initialState,

  on(LegalDocumentDetailActions.loadLegalDocumentDetail, state => ({
    ...state,
    document: null,
    loading: true,
    error: null
  })),

  on(LegalDocumentDetailActions.loadLegalDocumentDetailSuccess, (state, { document }) => ({
    ...state,
    document,
    loading: false
  })),

  on(LegalDocumentDetailActions.loadLegalDocumentDetailFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  }))
);