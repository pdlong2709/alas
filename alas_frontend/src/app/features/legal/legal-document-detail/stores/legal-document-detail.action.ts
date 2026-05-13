import { createAction, props } from '@ngrx/store';
import { DocumentInfo } from '../../../models/legal-document-detail.model';

export const loadLegalDocumentDetail = createAction(
  '[Legal Document Detail] Load',
  props<{ id: number }>()
);

export const loadLegalDocumentDetailSuccess = createAction(
  '[Legal Document Detail] Load Success',
  props<{ document: DocumentInfo }>()
);

export const loadLegalDocumentDetailFailure = createAction(
  '[Legal Document Detail] Load Failure',
  props<{ error: string }>()
);