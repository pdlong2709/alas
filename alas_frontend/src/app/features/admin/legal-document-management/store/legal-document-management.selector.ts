import { createFeatureSelector, createSelector } from "@ngrx/store";
import { LegalDocumentManagementState } from "./legal-document-management.reducer";

export const selectLegalDocMgmtState = createFeatureSelector<LegalDocumentManagementState>('legalDocMgmt');

export const selectLegalDocMgmtLoading = createSelector(
    selectLegalDocMgmtState,
    (state: LegalDocumentManagementState) => state.isLoading
);

export const selectLegalDocMgmtError = createSelector(
    selectLegalDocMgmtState,
    (state: LegalDocumentManagementState) => state.error
);

export const selectLegalDocMgmtMutating = createSelector(
    selectLegalDocMgmtState,
    (state: LegalDocumentManagementState) => state.isMutating
);

export const selectLegalDocMgmtMutationError = createSelector(
    selectLegalDocMgmtState,
    (state: LegalDocumentManagementState) => state.mutationError
);

export const selectLegalDocMgmtMutationSuccess = createSelector(
    selectLegalDocMgmtState,
    (state: LegalDocumentManagementState) => state.mutationSuccess
);

export const selectLegalDocuments = createSelector(
    selectLegalDocMgmtState,
    (state: LegalDocumentManagementState) => state.documents
);

export const selectLegalDocMgmtPageInfo = createSelector(
    selectLegalDocMgmtState,
    (state: LegalDocumentManagementState) => state.pageInfo
);

export const selectLegalDocumentsTotalCount = createSelector(
    selectLegalDocMgmtPageInfo,
    (pageInfo) => pageInfo.totalElements
);

export const selectLegalDocumentsCurrentPage = createSelector(
    selectLegalDocMgmtPageInfo,
    (pageInfo) => pageInfo.number
);

export const selectLegalDocumentsPageSize = createSelector(
    selectLegalDocMgmtPageInfo,
    (pageInfo) => pageInfo.size
);

export const selectLegalDocumentsTotalPages = createSelector(
    selectLegalDocMgmtPageInfo,
    (pageInfo) => pageInfo.totalPages
);

export const selectLegalDocMgmtStatistics = createSelector(
    selectLegalDocMgmtState,
    (state: LegalDocumentManagementState) => state.statistics
);

export const selectLegalDocMgmtStatisticsLoading = createSelector(
    selectLegalDocMgmtState,
    (state: LegalDocumentManagementState) => state.statisticsLoading
);

export const selectLegalDocMgmtStatisticsError = createSelector(
    selectLegalDocMgmtState,
    (state: LegalDocumentManagementState) => state.statisticsError
);
