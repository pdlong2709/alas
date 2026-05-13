import { createReducer, on } from "@ngrx/store";
import { LegalDocument, StatisticDocumentResponse } from "@features/models/legal-document.model";
import { PageInfo } from "@shared/models/api-response.model";
import * as LegalDocMgmtActions from "./legal-document-management.action";

export interface LegalDocumentManagementState {
    documents: LegalDocument[];
    isLoading: boolean;
    error: string | null;
    pageInfo: PageInfo;
    isMutating: boolean;
    mutationError: string | null;
    mutationSuccess: boolean;
    statistics: StatisticDocumentResponse | null;
    statisticsLoading: boolean;
    statisticsError: string | null;
}

export const initialLegalDocMgmtState: LegalDocumentManagementState = {
    documents: [],
    isLoading: false,
    error: null,
    isMutating: false,
    mutationError: null,
    mutationSuccess: false,
    statistics: null,
    statisticsLoading: false,
    statisticsError: null,
    pageInfo: {
        totalElements: 0,
        totalPages: 0,
        size: 0,
        number: 0,
        first: true,
        last: true,
        numberOfElements: 0,
        empty: true,
    },
};

export const legalDocMgmtReducer = createReducer(
    initialLegalDocMgmtState,

    on(LegalDocMgmtActions.findAllLegalDocuments, (state) => ({
        ...state,
        isLoading: true,
        error: null
    })),
    on(LegalDocMgmtActions.filterLegalDocuments, (state) => ({
        ...state,
        isLoading: true,
        error: null
    })),
    on(LegalDocMgmtActions.findAllLegalDocumentsSuccess, (state, { documents, pageInfo }) => ({
        ...state,
        isLoading: false,
        documents,
        pageInfo,
        error: null
    })),
    on(LegalDocMgmtActions.filterLegalDocumentsSuccess, (state, { documents, pageInfo }) => ({
        ...state,
        isLoading: false,
        documents,
        pageInfo,
        error: null
    })),
    on(LegalDocMgmtActions.findAllLegalDocumentsFailure, (state, { error }) => ({
        ...state,
        isLoading: false,
        error,
        documents: []
    })),
    on(LegalDocMgmtActions.filterLegalDocumentsFailure, (state, { error }) => ({
        ...state,
        isLoading: false,
        error,
        documents: []
    })),

    on(LegalDocMgmtActions.loadStatisticDocument, (state) => ({
        ...state,
        statisticsLoading: true,
        statisticsError: null,
    })),
    on(LegalDocMgmtActions.loadStatisticDocumentSuccess, (state, { statistics }) => ({
        ...state,
        statisticsLoading: false,
        statistics,
        statisticsError: null,
    })),
    on(LegalDocMgmtActions.loadStatisticDocumentFailure, (state, { error }) => ({
        ...state,
        statisticsLoading: false,
        statistics: null,
        statisticsError: error,
    })),

    on(
        LegalDocMgmtActions.validDocument,
        LegalDocMgmtActions.editLegalDocument,
        LegalDocMgmtActions.editLegalArticle,
        LegalDocMgmtActions.editLegalClause,
        LegalDocMgmtActions.editLegalSection,
        LegalDocMgmtActions.editLegalChapter,
        LegalDocMgmtActions.editListClauseByArticle,
        LegalDocMgmtActions.editListArticleBySection,
        LegalDocMgmtActions.editListArticleByChapter,
        LegalDocMgmtActions.editListArticleByDocument,
        LegalDocMgmtActions.editListSectionByChapter,
        LegalDocMgmtActions.editListChapterByDocument,
        (state) => ({
            ...state,
            isMutating: true,
            mutationError: null,
            mutationSuccess: false,
        })
    ),

    on(
        LegalDocMgmtActions.validDocumentSuccess,
        LegalDocMgmtActions.editLegalDocumentSuccess,
        LegalDocMgmtActions.editLegalArticleSuccess,
        LegalDocMgmtActions.editLegalClauseSuccess,
        LegalDocMgmtActions.editLegalSectionSuccess,
        LegalDocMgmtActions.editLegalChapterSuccess,
        LegalDocMgmtActions.editListClauseByArticleSuccess,
        LegalDocMgmtActions.editListArticleBySectionSuccess,
        LegalDocMgmtActions.editListArticleByChapterSuccess,
        LegalDocMgmtActions.editListArticleByDocumentSuccess,
        LegalDocMgmtActions.editListSectionByChapterSuccess,
        LegalDocMgmtActions.editListChapterByDocumentSuccess,
        (state) => ({
            ...state,
            isMutating: false,
            mutationError: null,
            mutationSuccess: true,
        })
    ),

    on(
        LegalDocMgmtActions.validDocumentFailure,
        LegalDocMgmtActions.editLegalDocumentFailure,
        LegalDocMgmtActions.editLegalArticleFailure,
        LegalDocMgmtActions.editLegalClauseFailure,
        LegalDocMgmtActions.editLegalSectionFailure,
        LegalDocMgmtActions.editLegalChapterFailure,
        LegalDocMgmtActions.editListClauseByArticleFailure,
        LegalDocMgmtActions.editListArticleBySectionFailure,
        LegalDocMgmtActions.editListArticleByChapterFailure,
        LegalDocMgmtActions.editListArticleByDocumentFailure,
        LegalDocMgmtActions.editListSectionByChapterFailure,
        LegalDocMgmtActions.editListChapterByDocumentFailure,
        (state, { error }) => ({
            ...state,
            isMutating: false,
            mutationError: error,
            mutationSuccess: false,
        })
    ),
);
