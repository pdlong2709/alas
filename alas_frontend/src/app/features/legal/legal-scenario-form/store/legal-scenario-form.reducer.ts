import { createReducer, on } from '@ngrx/store';
import {
    ArticleBySectionResponse,
    ChapterByDocumentResponse,
    ClauseByArticleResponse,
    LegalDocumentResponse,
    SectionByChapterResponse,
} from '@features/models/legal-reference.model';
import * as LegalScenarioForm from './legal-scenario-form.action';

export interface LegalScenarioFormState {
    // Documents
    documents: LegalDocumentResponse[];
    documentsLoading: boolean;
    documentsError: string | null;

    // Chapters
    chapters: ChapterByDocumentResponse[];
    chaptersLoading: boolean;
    chaptersError: string | null;

    // Sections
    sections: SectionByChapterResponse[];
    sectionsLoading: boolean;
    sectionsError: string | null;

    // Articles by Section
    articles: ArticleBySectionResponse[];
    articlesLoading: boolean;
    articlesError: string | null;

    // Clauses
    clauses: ClauseByArticleResponse[];
    clausesLoading: boolean;
    clausesError: string | null;

    // Articles by Document
    articlesByDocument: ArticleBySectionResponse[];
    articlesByDocumentLoading: boolean;
    articlesByDocumentError: string | null;
}

export const initialState: LegalScenarioFormState = {
    documents: [],
    documentsLoading: false,
    documentsError: null,

    chapters: [],
    chaptersLoading: false,
    chaptersError: null,

    sections: [],
    sectionsLoading: false,
    sectionsError: null,

    articles: [],
    articlesLoading: false,
    articlesError: null,

    clauses: [],
    clausesLoading: false,
    clausesError: null,

    articlesByDocument: [],
    articlesByDocumentLoading: false,
    articlesByDocumentError: null,
};

export const legalScenarioFormReducer = createReducer(
    initialState,

    // =========== Load Legal Documents ===========
    on(LegalScenarioForm.loadLegalDocuments, state => ({
        ...state,
        documentsLoading: true,
        documentsError: null,
    })),
    on(LegalScenarioForm.loadLegalDocumentsSuccess, (state, { documents }) => ({
        ...state,
        documents,
        documentsLoading: false,
    })),
    on(LegalScenarioForm.loadLegalDocumentsFailure, (state, { error }) => ({
        ...state,
        documentsLoading: false,
        documentsError: error,
    })),

    // =========== Load Chapters By Document ===========
    on(LegalScenarioForm.loadChaptersByDocument, state => ({
        ...state,
        chaptersLoading: true,
        chaptersError: null,
    })),
    on(LegalScenarioForm.loadChaptersByDocumentSuccess, (state, { chapters }) => ({
        ...state,
        chapters,
        chaptersLoading: false,
    })),
    on(LegalScenarioForm.loadChaptersByDocumentFailure, (state, { error }) => ({
        ...state,
        chaptersLoading: false,
        chaptersError: error,
    })),

    // =========== Load Sections By Chapter ===========
    on(LegalScenarioForm.loadSectionsByChapter, state => ({
        ...state,
        sectionsLoading: true,
        sectionsError: null,
    })),
    on(LegalScenarioForm.loadSectionsByChapterSuccess, (state, { sections }) => ({
        ...state,
        sections,
        sectionsLoading: false,
    })),
    on(LegalScenarioForm.loadSectionsByChapterFailure, (state, { error }) => ({
        ...state,
        sectionsLoading: false,
        sectionsError: error,
    })),

    // =========== Load Articles By Section ===========
    on(LegalScenarioForm.loadArticlesBySection, state => ({
        ...state,
        articlesLoading: true,
        articlesError: null,
    })),
    on(LegalScenarioForm.loadArticlesBySectionSuccess, (state, { articles }) => ({
        ...state,
        articles,
        articlesLoading: false,
    })),
    on(LegalScenarioForm.loadArticlesBySectionFailure, (state, { error }) => ({
        ...state,
        articlesLoading: false,
        articlesError: error,
    })),

    // =========== Load Clauses By Article ===========
    on(LegalScenarioForm.loadClausesByArticle, state => ({
        ...state,
        clausesLoading: true,
        clausesError: null,
    })),
    on(LegalScenarioForm.loadClausesByArticleSuccess, (state, { clauses }) => ({
        ...state,
        clauses,
        clausesLoading: false,
    })),
    on(LegalScenarioForm.loadClausesByArticleFailure, (state, { error }) => ({
        ...state,
        clausesLoading: false,
        clausesError: error,
    })),

    // =========== Load Articles By Document ===========
    on(LegalScenarioForm.loadArticlesByDocument, state => ({
        ...state,
        articlesByDocumentLoading: true,
        articlesByDocumentError: null,
    })),
    on(LegalScenarioForm.loadArticlesByDocumentSuccess, (state, { articles }) => ({
        ...state,
        articlesByDocument: articles,
        articlesByDocumentLoading: false,
    })),
    on(LegalScenarioForm.loadArticlesByDocumentFailure, (state, { error }) => ({
        ...state,
        articlesByDocumentLoading: false,
        articlesByDocumentError: error,
    }))
);
