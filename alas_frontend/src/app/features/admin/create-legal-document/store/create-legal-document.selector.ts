import { createFeatureSelector, createSelector } from "@ngrx/store";
import { CreateLegalDocumentState } from "./create-legal-document.reducer";

export const selectCreateLegalDocumentState = createFeatureSelector<CreateLegalDocumentState>('createLegalDocument');

export const selectIsParsingDocument = createSelector(
	selectCreateLegalDocumentState,
	(state) => state.isParsing
);

export const selectIsCancellingOcr = createSelector(
	selectCreateLegalDocumentState,
	(state) => state.isCancellingOcr
);

export const selectIsCreatingDocument = createSelector(
	selectCreateLegalDocumentState,
	(state) => state.isCreating
);

export const selectParsedDocument = createSelector(
	selectCreateLegalDocumentState,
	(state) => state.parseDocument
);

export const selectCreatedDocument = createSelector(
	selectCreateLegalDocumentState,
	(state) => state.createdDocument
);

export const selectCurrentDocument = createSelector(
	selectCreateLegalDocumentState,
	(state) => state.currentDocument
);

export const selectValidationIssues = createSelector(
	selectCreateLegalDocumentState,
	(state) => state.validationIssues
);

export const selectNodeIssueCount = createSelector(
	selectCreateLegalDocumentState,
	(state) => state.nodeIssueCount
);

export const selectCanUndo = createSelector(
	selectCreateLegalDocumentState,
	(state) => state.pastDocuments.length > 0
);

export const selectCanRedo = createSelector(
	selectCreateLegalDocumentState,
	(state) => state.futureDocuments.length > 0
);

export const selectHistoryCurrentDocument = createSelector(
	selectCreateLegalDocumentState,
	(state) => state.currentDocument
);

export const selectTreeOperationAudit = createSelector(
	selectCreateLegalDocumentState,
	(state) => state.treeOperationAudit
);

export const selectParseJobCreated = createSelector(
	selectCreateLegalDocumentState,
	(state) => state.parseJobCreated
);

export const selectParseJobStatus = createSelector(
	selectCreateLegalDocumentState,
	(state) => state.parseJobStatus
);

export const selectParseError = createSelector(
	selectCreateLegalDocumentState,
	(state) => state.parseError
);