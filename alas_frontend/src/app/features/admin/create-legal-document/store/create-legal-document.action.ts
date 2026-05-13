import { CreateDocumentRequest, DocumentInfo, OcrParseJobCreatedResponse, OcrParseJobStatusResponse } from "@features/models/legal-document.model";
import { createAction, props } from "@ngrx/store";
import { ValidationIssue } from "../services/document-state.service";

export interface TreeOperationAudit {
    type:
        | 'METADATA_UPDATED'
        | 'NODE_UPDATED'
        | 'NODE_ADDED'
        | 'NODE_DELETED'
        | 'NODE_MOVED'
        | 'NODE_REORDERED'
        | 'UNDO'
        | 'REDO';
    detail: string;
    timestamp: number;
}

export const parseDocumentToTree = createAction(
    "[Admin Legal Document Management] Parse Document To Tree",
    props<{ payload: File }>()
);

export const parseDocumentToTreeSuccess = createAction(
    "[Admin Legal Document Management] Parse Document To Tree Success",
    props<{ documentInfo: DocumentInfo }>()
);

export const parseDocumentToTreeFailure = createAction(
    "[Admin Legal Document Management] Parse Document To Tree Failure",
    props<{ error: string }>()
);

export const parseDocumentToTreeAsync = createAction(
    "[Admin Legal Document Management] Parse Document To Tree Async",
    props<{ payload: File }>()
);

export const parseDocumentToTreeAsyncSuccess = createAction(
    "[Admin Legal Document Management] Parse Document To Tree Async Success",
    props<{ jobCreated: OcrParseJobCreatedResponse }>()
);

export const parseDocumentToTreeAsyncFailure = createAction(
    "[Admin Legal Document Management] Parse Document To Tree Async Failure",
    props<{ error: string }>()
);

export const getAsyncParseJobStatus = createAction(
    "[Admin Legal Document Management] Get Async Parse Job Status",
    props<{ jobId: number }>()
);

export const getAsyncParseJobStatusSuccess = createAction(
    "[Admin Legal Document Management] Get Async Parse Job Status Success",
    props<{ jobStatus: OcrParseJobStatusResponse }>()
);

export const getAsyncParseJobStatusFailure = createAction(
    "[Admin Legal Document Management] Get Async Parse Job Status Failure",
    props<{ error: string }>()
);

export const getAsyncParseJobResult = createAction(
    "[Admin Legal Document Management] Get Async Parse Job Result",
    props<{ jobId: number }>()
);

export const getAsyncParseJobResultSuccess = createAction(
    "[Admin Legal Document Management] Get Async Parse Job Result Success",
    props<{ documentInfo: DocumentInfo }>()
);

export const getAsyncParseJobResultFailure = createAction(
    "[Admin Legal Document Management] Get Async Parse Job Result Failure",
    props<{ error: string }>()
);

export const cancelAsyncParseJob = createAction(
    "[Admin Legal Document Management] Cancel Async Parse Job",
    props<{ jobId: number }>()
);

export const cancelAsyncParseJobSuccess = createAction(
    "[Admin Legal Document Management] Cancel Async Parse Job Success",
    props<{ jobId: number }>()
);

export const cancelAsyncParseJobFailure = createAction(
    "[Admin Legal Document Management] Cancel Async Parse Job Failure",
    props<{ error: string }>()
);

export const createDocument = createAction(
    "[Admin Legal Document Management] Create Document",
    props<{ payload: CreateDocumentRequest }>()
);

export const createDocumentSuccess = createAction(
    "[Admin Legal Document Management] Create Document Success",
    props<{ documentInfo: DocumentInfo }>()
);

export const createDocumentFailure = createAction(
    "[Admin Legal Document Management] Create Document Failure",
    props<{ error: string }>()
);

export const commitDocumentChange = createAction(
    "[Admin Legal Document Management] Commit Document Change",
    props<{ previous: DocumentInfo; current: DocumentInfo }>()
);

export const undoDocumentChange = createAction(
    "[Admin Legal Document Management] Undo Document Change"
);

export const redoDocumentChange = createAction(
    "[Admin Legal Document Management] Redo Document Change"
);

export const clearHistory = createAction(
    "[Admin Legal Document Management] Clear History"
);

export const setValidationIssues = createAction(
    "[Admin Legal Document Management] Set Validation Issues",
    props<{ issues: ValidationIssue[] }>()
);

export const clearValidationIssues = createAction(
    "[Admin Legal Document Management] Clear Validation Issues"
);

export const metadataUpdated = createAction(
    "[Admin Legal Document Management] Metadata Updated",
    props<{ detail: string }>()
);

export const nodeUpdated = createAction(
    "[Admin Legal Document Management] Node Updated",
    props<{ detail: string }>()
);

export const nodeAdded = createAction(
    "[Admin Legal Document Management] Node Added",
    props<{ detail: string }>()
);

export const nodeDeleted = createAction(
    "[Admin Legal Document Management] Node Deleted",
    props<{ detail: string }>()
);

export const nodeMoved = createAction(
    "[Admin Legal Document Management] Node Moved",
    props<{ detail: string }>()
);

export const nodeReordered = createAction(
    "[Admin Legal Document Management] Node Reordered",
    props<{ detail: string }>()
);

export const undoApplied = createAction(
    "[Admin Legal Document Management] Undo Applied",
    props<{ detail: string }>()
);

export const redoApplied = createAction(
    "[Admin Legal Document Management] Redo Applied",
    props<{ detail: string }>()
);

export const clearTreeOperationAudit = createAction(
    "[Admin Legal Document Management] Clear Tree Operation Audit"
);

export const resetCreateLegalDocumentState = createAction(
    "[Admin Legal Document Management] Reset Create Legal Document State"
);