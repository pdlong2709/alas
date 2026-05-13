import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LegalScenarioFormState } from './legal-scenario-form.reducer';

export const selectLegalScenarioFormState =
    createFeatureSelector<LegalScenarioFormState>('legalScenarioForm');

// =========== Documents ===========
export const selectDocuments = createSelector(
    selectLegalScenarioFormState,
    state => state.documents
);

export const selectDocumentsLoading = createSelector(
    selectLegalScenarioFormState,
    state => state.documentsLoading
);

export const selectDocumentsError = createSelector(
    selectLegalScenarioFormState,
    state => state.documentsError
);

// =========== Chapters ===========
export const selectChapters = createSelector(
    selectLegalScenarioFormState,
    state => state.chapters
);

export const selectChaptersLoading = createSelector(
    selectLegalScenarioFormState,
    state => state.chaptersLoading
);

export const selectChaptersError = createSelector(
    selectLegalScenarioFormState,
    state => state.chaptersError
);

// =========== Sections ===========
export const selectSections = createSelector(
    selectLegalScenarioFormState,
    state => state.sections
);

export const selectSectionsLoading = createSelector(
    selectLegalScenarioFormState,
    state => state.sectionsLoading
);

export const selectSectionsError = createSelector(
    selectLegalScenarioFormState,
    state => state.sectionsError
);

// =========== Articles By Section ===========
export const selectArticles = createSelector(
    selectLegalScenarioFormState,
    state => state.articles
);

export const selectArticlesLoading = createSelector(
    selectLegalScenarioFormState,
    state => state.articlesLoading
);

export const selectArticlesError = createSelector(
    selectLegalScenarioFormState,
    state => state.articlesError
);

// =========== Clauses ===========
export const selectClauses = createSelector(
    selectLegalScenarioFormState,
    state => state.clauses
);

export const selectClausesLoading = createSelector(
    selectLegalScenarioFormState,
    state => state.clausesLoading
);

export const selectClausesError = createSelector(
    selectLegalScenarioFormState,
    state => state.clausesError
);

// =========== Articles By Document ===========
export const selectArticlesByDocument = createSelector(
    selectLegalScenarioFormState,
    state => state.articlesByDocument
);

export const selectArticlesByDocumentLoading = createSelector(
    selectLegalScenarioFormState,
    state => state.articlesByDocumentLoading
);

export const selectArticlesByDocumentError = createSelector(
    selectLegalScenarioFormState,
    state => state.articlesByDocumentError
);
