import { createAction, props } from '@ngrx/store';
import { LegalDocument, DocumentHierarchyResponse, FilterLegalDocumentRequest } from '../../../models/legal-document.model';
import { Page } from '@shared/models/api-response.model';

export const loadLegalDocuments = createAction(
  '[Legal Document] Load',
  props<{ status: string; page: number; size: number }>()
);

export const loadLegalDocumentsSuccess = createAction(
  '[Legal Document] Load Success',
  props<{ documents: Page<LegalDocument> }>()
);

export const loadLegalDocumentsFailure = createAction(
  '[Legal Document] Load Failure',
  props<{ error: string }>()
);

export const loadDocumentHierarchy = createAction(
  '[Legal Document] Load Hierarchy',
  props<{ documentId: number }>()
);

export const loadDocumentHierarchySuccess = createAction(
  '[Legal Document] Load Hierarchy Success',
  props<{ hierarchy: DocumentHierarchyResponse }>()
);

export const loadDocumentHierarchyFailure = createAction(
  '[Legal Document] Load Hierarchy Failure',
  props<{ error: string }>()
);

// ==== Filter Legal Document Actions ====
export const filterLegalDocument = createAction(
  "[Legal Document] Filter",
  props<{ payload: FilterLegalDocumentRequest }>()
);

export const filterLegalDocumentSuccess = createAction(
  "[Legal Document] Filter Success",
  props<{ documents: Page<LegalDocument> }>()
);

export const filterLegalDocumentFailure = createAction(
  "[Legal Document] Filter Failure",
  props<{ error: string }>()
);