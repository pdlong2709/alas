import { createAction, props } from '@ngrx/store';
import {
  DocumentHierarchyData,
  CreateRelationshipRequest,
  UpdateRelationshipRequest,
  CreateRelationshipResponse,
  UpdateRelationshipResponse,
} from '@features/models/document-relationship.model';
import { LegalDocument } from '@features/models/legal-document.model';

export const loadDocuments = createAction(
  '[Document Relationship] Load Documents',
);
export const loadDocumentsSuccess = createAction(
  '[Document Relationship] Load Documents Success',
  props<{ documents: LegalDocument[] }>(),
);
export const loadDocumentsFailure = createAction(
  '[Document Relationship] Load Documents Failure',
  props<{ error: string }>(),
);

export const loadRelationships = createAction(
  '[Document Relationship] Load Relationships',
  props<{ documentId: number }>(),
);
export const loadRelationshipsSuccess = createAction(
  '[Document Relationship] Load Relationships Success',
  props<{ relationships: DocumentHierarchyData }>(),
);
export const loadRelationshipsFailure = createAction(
  '[Document Relationship] Load Relationships Failure',
  props<{ error: string }>(),
);

export const createRelationship = createAction(
  '[Document Relationship] Create Relationship',
  props<{ request: CreateRelationshipRequest }>(),
);
export const createRelationshipSuccess = createAction(
  '[Document Relationship] Create Relationship Success',
  props<{ response: CreateRelationshipResponse }>(),
);
export const createRelationshipFailure = createAction(
  '[Document Relationship] Create Relationship Failure',
  props<{ error: string }>(),
);

export const updateRelationship = createAction(
  '[Document Relationship] Update Relationship',
  props<{ request: UpdateRelationshipRequest; relationshipId: number }>(),
);
export const updateRelationshipSuccess = createAction(
  '[Document Relationship] Update Relationship Success',
  props<{
    response: UpdateRelationshipResponse;
    relationshipId: number;
    newType: string;
  }>(),
);
export const updateRelationshipFailure = createAction(
  '[Document Relationship] Update Relationship Failure',
  props<{ error: string }>(),
);

export const deleteRelationship = createAction(
  '[Document Relationship] Delete Relationship',
  props<{ relationshipId: number }>(),
);
export const deleteRelationshipSuccess = createAction(
  '[Document Relationship] Delete Relationship Success',
  props<{ relationshipId: number }>(),
);
export const deleteRelationshipFailure = createAction(
  '[Document Relationship] Delete Relationship Failure',
  props<{ error: string }>(),
);

export const selectDocument = createAction(
  '[Document Relationship] Select Document',
  props<{ document: LegalDocument | null }>(),
);
export const resetState = createAction('[Document Relationship] Reset State');
