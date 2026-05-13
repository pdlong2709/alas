import { DocumentInfo, OcrParseJobCreatedResponse, OcrParseJobStatusResponse } from "@features/models/legal-document.model";
import { createReducer, on } from "@ngrx/store";
import * as CreateLegalDocumentActions from "./create-legal-document.action";
import { ValidationIssue } from "../services/document-state.service";
import { TreeOperationAudit } from "./create-legal-document.action";

export interface CreateLegalDocumentState {
    isParsing: boolean;
    isCancellingOcr: boolean;
    isCreating: boolean;
    isPublishing: boolean;

    parseDocument: DocumentInfo | null;
    createdDocument: DocumentInfo | null;
    currentDocument: DocumentInfo | null;

    parseJobCreated: OcrParseJobCreatedResponse | null;
    parseJobStatus: OcrParseJobStatusResponse | null;

    pastDocuments: DocumentInfo[];
    futureDocuments: DocumentInfo[];

    validationIssues: ValidationIssue[];
    nodeIssueCount: Record<string, number>;
    treeOperationAudit: TreeOperationAudit[];

    parseError: string | null;
    createError: string | null;
    publishError: string | null;
}

export const initialCreateLegalDocumentState: CreateLegalDocumentState = {
    isParsing: false,
    isCancellingOcr: false,
    isCreating: false,
    isPublishing: false,

    parseDocument: null,
    createdDocument: null,
    currentDocument: null,

    parseJobCreated: null,
    parseJobStatus: null,

    pastDocuments: [],
    futureDocuments: [],

    validationIssues: [],
    nodeIssueCount: {},
    treeOperationAudit: [],

    parseError: null,
    createError: null,
    publishError: null,
};

export const creatLegalDocumentReducer = createReducer(
    initialCreateLegalDocumentState,
    on(CreateLegalDocumentActions.parseDocumentToTree, (state) => ({
        ...state,
        isParsing: true,
        isCancellingOcr: false,
        parseDocument: null,
        currentDocument: null,
        createdDocument: null,
        parseJobCreated: null,
        parseJobStatus: null,
        pastDocuments: [],
        futureDocuments: [],
        validationIssues: [],
        nodeIssueCount: {},
        treeOperationAudit: [],
        parseError: null,
    })),
    on(CreateLegalDocumentActions.parseDocumentToTreeSuccess, (state, { documentInfo }) => ({
        ...state,
        isParsing: false,
        parseDocument: documentInfo,
        currentDocument: documentInfo,
        parseJobCreated: null,
        parseJobStatus: null,
        pastDocuments: [],
        futureDocuments: [],
        validationIssues: [],
        nodeIssueCount: {},
        treeOperationAudit: [],
    })),
    on(CreateLegalDocumentActions.parseDocumentToTreeFailure, (state, { error }) => ({
        ...state,
        isParsing: false,
        parseDocument: null,
        currentDocument: null,
        createdDocument: null,
        parseJobCreated: null,
        parseJobStatus: null,
        pastDocuments: [],
        futureDocuments: [],
        validationIssues: [],
        nodeIssueCount: {},
        treeOperationAudit: [],
        parseError: error,
    })),
    on(CreateLegalDocumentActions.parseDocumentToTreeAsync, (state) => ({
        ...state,
        isParsing: true,
        isCancellingOcr: false,
        parseDocument: null,
        currentDocument: null,
        createdDocument: null,
        parseJobCreated: null,
        parseJobStatus: null,
        pastDocuments: [],
        futureDocuments: [],
        validationIssues: [],
        nodeIssueCount: {},
        treeOperationAudit: [],
        parseError: null,
    })),
    on(CreateLegalDocumentActions.parseDocumentToTreeAsyncSuccess, (state, { jobCreated }) => ({
        ...state,
        isParsing: true,
        parseJobCreated: jobCreated,
        parseJobStatus: null,
        parseError: null,
    })),
    on(CreateLegalDocumentActions.parseDocumentToTreeAsyncFailure, (state, { error }) => ({
        ...state,
        isParsing: false,
        isCancellingOcr: false,
        parseJobCreated: null,
        parseJobStatus: null,
        parseError: error,
    })),
    on(CreateLegalDocumentActions.getAsyncParseJobStatus, (state) => ({
        ...state,
        parseJobStatus: null,
        parseError: null,
        isParsing: true,
    })),
    on(CreateLegalDocumentActions.getAsyncParseJobStatusSuccess, (state, { jobStatus }) => ({
        ...state,
        parseJobStatus: jobStatus,
        isParsing: true,
    })),
    on(CreateLegalDocumentActions.getAsyncParseJobStatusFailure, (state, { error }) => ({
        ...state,
        isParsing: false,
        isCancellingOcr: false,
        parseJobStatus: null,
        parseError: error,
    })),
    on(CreateLegalDocumentActions.getAsyncParseJobResult, (state) => ({
        ...state,
        isParsing: true,
        parseError: null,
    })),
    on(CreateLegalDocumentActions.getAsyncParseJobResultSuccess, (state, { documentInfo }) => ({
        ...state,
        isParsing: false,
        isCancellingOcr: false,
        parseDocument: documentInfo,
        currentDocument: documentInfo,
        parseJobCreated: null,
        parseJobStatus: null,
        pastDocuments: [],
        futureDocuments: [],
        validationIssues: [],
        nodeIssueCount: {},
        treeOperationAudit: [],
    })),
    on(CreateLegalDocumentActions.getAsyncParseJobResultFailure, (state, { error }) => ({
        ...state,        
        isParsing: false,
        isCancellingOcr: false,
        parseDocument: null,
        currentDocument: null,
        createdDocument: null,
        parseJobCreated: null,
        parseJobStatus: null,
        pastDocuments: [],
        futureDocuments: [],
        validationIssues: [],
        nodeIssueCount: {},
        treeOperationAudit: [],
        parseError: error,
    })),

    on(CreateLegalDocumentActions.cancelAsyncParseJob, (state) => ({
        ...state,
        isCancellingOcr: true,
        parseError: null,
    })),
    on(CreateLegalDocumentActions.cancelAsyncParseJobSuccess, (state) => ({
        ...state,
        isParsing: false,
        isCancellingOcr: false,
        parseJobStatus: null,
        parseDocument: null,
        currentDocument: null,
        createdDocument: null,
        parseJobCreated: null,
        pastDocuments: [],
        futureDocuments: [],
        validationIssues: [],
        nodeIssueCount: {},
        treeOperationAudit: [],
        parseError: 'Tiến trình OCR đã được hủy.',
    })),
    on(CreateLegalDocumentActions.cancelAsyncParseJobFailure, (state, { error }) => ({
        ...state,
        isCancellingOcr: false,
        parseError: error,
    })),

    on(CreateLegalDocumentActions.createDocument, (state) => ({
        ...state,
        isCreating: true,
        createError: null,
    })),
    on(CreateLegalDocumentActions.createDocumentSuccess, (state, { documentInfo }) => ({
        ...state,
        isCreating: false,
        createdDocument: documentInfo,
        currentDocument: documentInfo,
        parseError: null,
        createError: null,
    })),
    on(CreateLegalDocumentActions.createDocumentFailure, (state, { error }) => ({
        ...state,
        isCreating: false,
        createError: error,
    })),
    on(CreateLegalDocumentActions.commitDocumentChange, (state, { previous, current }) => ({
        ...state,
        currentDocument: current,
        pastDocuments: [...state.pastDocuments, previous],
        futureDocuments: [],
    })),
    on(CreateLegalDocumentActions.undoDocumentChange, (state) => {
        if (state.pastDocuments.length === 0 || !state.currentDocument) {
            return state;
        }
        const previous = state.pastDocuments[state.pastDocuments.length - 1];
        return {
            ...state,
            currentDocument: previous,
            pastDocuments: state.pastDocuments.slice(0, -1),
            futureDocuments: [state.currentDocument, ...state.futureDocuments],
        };
    }),
    on(CreateLegalDocumentActions.redoDocumentChange, (state) => {
        if (state.futureDocuments.length === 0 || !state.currentDocument) {
            return state;
        }
        const [next, ...rest] = state.futureDocuments;
        return {
            ...state,
            currentDocument: next,
            pastDocuments: [...state.pastDocuments, state.currentDocument],
            futureDocuments: rest,
        };
    }),
    on(CreateLegalDocumentActions.clearHistory, (state) => ({
        ...state,
        pastDocuments: [],
        futureDocuments: [],
    })),
    on(CreateLegalDocumentActions.setValidationIssues, (state, { issues }) => ({
        ...state,
        validationIssues: issues,
        nodeIssueCount: buildNodeIssueCount(issues),
    })),
    on(CreateLegalDocumentActions.clearValidationIssues, (state) => ({
        ...state,
        validationIssues: [],
        nodeIssueCount: {},
    })),
    on(CreateLegalDocumentActions.metadataUpdated, (state, { detail }) => ({
        ...state,
        treeOperationAudit: [...state.treeOperationAudit, createAudit('METADATA_UPDATED', detail)],
    })),
    on(CreateLegalDocumentActions.nodeUpdated, (state, { detail }) => ({
        ...state,
        treeOperationAudit: [...state.treeOperationAudit, createAudit('NODE_UPDATED', detail)],
    })),
    on(CreateLegalDocumentActions.nodeAdded, (state, { detail }) => ({
        ...state,
        treeOperationAudit: [...state.treeOperationAudit, createAudit('NODE_ADDED', detail)],
    })),
    on(CreateLegalDocumentActions.nodeDeleted, (state, { detail }) => ({
        ...state,
        treeOperationAudit: [...state.treeOperationAudit, createAudit('NODE_DELETED', detail)],
    })),
    on(CreateLegalDocumentActions.nodeMoved, (state, { detail }) => ({
        ...state,
        treeOperationAudit: [...state.treeOperationAudit, createAudit('NODE_MOVED', detail)],
    })),
    on(CreateLegalDocumentActions.nodeReordered, (state, { detail }) => ({
        ...state,
        treeOperationAudit: [...state.treeOperationAudit, createAudit('NODE_REORDERED', detail)],
    })),
    on(CreateLegalDocumentActions.undoApplied, (state, { detail }) => ({
        ...state,
        treeOperationAudit: [...state.treeOperationAudit, createAudit('UNDO', detail)],
    })),
    on(CreateLegalDocumentActions.redoApplied, (state, { detail }) => ({
        ...state,
        treeOperationAudit: [...state.treeOperationAudit, createAudit('REDO', detail)],
    })),
    on(CreateLegalDocumentActions.clearTreeOperationAudit, (state) => ({
        ...state,
        treeOperationAudit: [],
    })),
    on(CreateLegalDocumentActions.resetCreateLegalDocumentState, () => ({
        ...initialCreateLegalDocumentState,
    })),
)

function buildNodeIssueCount(issues: ValidationIssue[]): Record<string, number> {
    return issues.reduce((acc, issue) => {
        if (!issue.nodeKey) return acc;
        acc[issue.nodeKey] = (acc[issue.nodeKey] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);
}

function createAudit(type: TreeOperationAudit['type'], detail: string): TreeOperationAudit {
    return {
        type,
        detail,
        timestamp: Date.now(),
    };
}