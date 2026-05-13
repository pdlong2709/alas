import {
    ArticleBySectionResponse,
    ChapterByDocumentResponse,
    ClauseByArticleResponse,
    LegalArticleByDocumentRequest,
    LegalArticleBySectionRequest,
    LegalChapterByDocumentRequest,
    LegalClauseByArticleRequest,
    LegalDocumentNoPageRequest,
    LegalDocumentResponse,
    LegalSectionByChapterRequest,
    SectionByChapterResponse,
} from "@features/models/legal-reference.model";
import { createAction, props } from "@ngrx/store";

// =========== Load Legal Documents ===========
export const loadLegalDocuments = createAction(
    '[Legal Scenario Form] Load Legal Documents',
    props<{ payload: LegalDocumentNoPageRequest }>()
);

export const loadLegalDocumentsSuccess = createAction(
    '[Legal Scenario Form] Load Legal Documents Success',
    props<{ documents: LegalDocumentResponse[] }>()
);

export const loadLegalDocumentsFailure = createAction(
    '[Legal Scenario Form] Load Legal Documents Failure',
    props<{ error: string }>()
);

// =========== Load Chapters By Document ===========
export const loadChaptersByDocument = createAction(
    '[Legal Scenario Form] Load Chapters By Document',
    props<{ payload: LegalChapterByDocumentRequest }>()
);

export const loadChaptersByDocumentSuccess = createAction(
    '[Legal Scenario Form] Load Chapters By Document Success',
    props<{ chapters: ChapterByDocumentResponse[] }>()
);

export const loadChaptersByDocumentFailure = createAction(
    '[Legal Scenario Form] Load Chapters By Document Failure',
    props<{ error: string }>()
);

// =========== Load Sections By Chapter ===========
export const loadSectionsByChapter = createAction(
    '[Legal Scenario Form] Load Sections By Chapter',
    props<{ payload: LegalSectionByChapterRequest }>()
);

export const loadSectionsByChapterSuccess = createAction(
    '[Legal Scenario Form] Load Sections By Chapter Success',
    props<{ sections: SectionByChapterResponse[] }>()
);

export const loadSectionsByChapterFailure = createAction(
    '[Legal Scenario Form] Load Sections By Chapter Failure',
    props<{ error: string }>()
);

// =========== Load Articles By Section ===========
export const loadArticlesBySection = createAction(
    '[Legal Scenario Form] Load Articles By Section',
    props<{ payload: LegalArticleBySectionRequest }>()
);

export const loadArticlesBySectionSuccess = createAction(
    '[Legal Scenario Form] Load Articles By Section Success',
    props<{ articles: ArticleBySectionResponse[] }>()
);

export const loadArticlesBySectionFailure = createAction(
    '[Legal Scenario Form] Load Articles By Section Failure',
    props<{ error: string }>()
);

// =========== Load Clauses By Article ===========
export const loadClausesByArticle = createAction(
    '[Legal Scenario Form] Load Clauses By Article',
    props<{ payload: LegalClauseByArticleRequest }>()
);

export const loadClausesByArticleSuccess = createAction(
    '[Legal Scenario Form] Load Clauses By Article Success',
    props<{ clauses: ClauseByArticleResponse[] }>()
);

export const loadClausesByArticleFailure = createAction(
    '[Legal Scenario Form] Load Clauses By Article Failure',
    props<{ error: string }>()
);

// =========== Load Articles By Document ===========
export const loadArticlesByDocument = createAction(
    '[Legal Scenario Form] Load Articles By Document',
    props<{ payload: LegalArticleByDocumentRequest }>()
);

export const loadArticlesByDocumentSuccess = createAction(
    '[Legal Scenario Form] Load Articles By Document Success',
    props<{ articles: ArticleBySectionResponse[] }>()
);

export const loadArticlesByDocumentFailure = createAction(
    '[Legal Scenario Form] Load Articles By Document Failure',
    props<{ error: string }>()
);


