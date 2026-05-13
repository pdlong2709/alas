import { createAction, props } from "@ngrx/store";
import { EditLegalArticleRequest, EditLegalChapterRequest, EditLegalClauseRequest, EditLegalDocumentRequest, EditLegalSectionRequest, EditListArticleByChapterRequest, EditListArticleByDocumentRequest, EditListArticleBySectionRequest, EditListChapterByDocumentRequest, EditListClauseByArticleRequest, EditListSectionByChapterRequest, FilterLegalDocumentRequest, LegalDocument, LegalDocumentRequest, statisticDocumentRequest, StatisticDocumentResponse, ValidDocumentRequest } from "@features/models/legal-document.model";
import { ApiResponse, PageInfo } from "@shared/models/api-response.model";
import { ArticleBySectionResponse, ChapterByDocumentResponse, ClauseByArticleResponse, LegalDocumentResponse, SectionByChapterResponse } from "@features/models/legal-reference.model";

export const findAllLegalDocuments = createAction(
    "[Admin Legal Document Management] Find All Legal Documents",
    props<{ payload: LegalDocumentRequest }>()
);

export const findAllLegalDocumentsSuccess = createAction(
    "[Admin Legal Document Management] Find All Legal Documents Success",
    props<{ documents: LegalDocument[]; pageInfo: PageInfo }>()
);

export const findAllLegalDocumentsFailure = createAction(
    "[Admin Legal Document Management] Find All Legal Documents Failure",
    props<{ error: string }>()
);

export const filterLegalDocuments = createAction(
    "[Admin Legal Document Management] Filter Legal Documents",
    props<{ payload: FilterLegalDocumentRequest }>()
);

export const filterLegalDocumentsSuccess = createAction(
    "[Admin Legal Document Management] Filter Legal Documents Success",
    props<{ documents: LegalDocument[]; pageInfo: PageInfo }>()
);

export const filterLegalDocumentsFailure = createAction(
    "[Admin Legal Document Management] Filter Legal Documents Failure",
    props<{ error: string }>()
);

export const loadStatisticDocument = createAction(
    "[Admin Legal Document Management] Load Statistic Document",
    props<{ payload: statisticDocumentRequest }>()
);

export const loadStatisticDocumentSuccess = createAction(
    "[Admin Legal Document Management] Load Statistic Document Success",
    props<{ statistics: StatisticDocumentResponse }>()
);

export const loadStatisticDocumentFailure = createAction(
    "[Admin Legal Document Management] Load Statistic Document Failure",
    props<{ error: string }>()
);

export const validDocument = createAction(
    "[Admin Legal Document Management] Valid Document",
    props<{ payload: ValidDocumentRequest; filterPayload: FilterLegalDocumentRequest }>()
);

export const validDocumentSuccess = createAction(
    "[Admin Legal Document Management] Valid Document Success"
);

export const validDocumentFailure = createAction(
    "[Admin Legal Document Management] Valid Document Failure",
    props<{ error: string }>()
);

// Sua item legal document
export const editLegalDocument = createAction(
    "[Admin Legal Document Management] Edit Legal Document",
    props<{ payload: EditLegalDocumentRequest }>()
);

export const editLegalDocumentSuccess = createAction(
    "[Admin Legal Document Management] Edit Legal Document Success",
    props<{ response: ApiResponse<LegalDocumentResponse> }>()
);

export const editLegalDocumentFailure = createAction(
    "[Admin Legal Document Management] Edit Legal Document Failure",
    props<{ error: string }>()
);

// Sửa item article
export const editLegalArticle = createAction(
    "[Admin Legal Document Management] Edit Legal Article",
    props<{ payload: EditLegalArticleRequest }>()
);

export const editLegalArticleSuccess = createAction(
    "[Admin Legal Document Management] Edit Legal Article Success",
    props<{ response: ApiResponse<ArticleBySectionResponse> }>()
);

export const editLegalArticleFailure = createAction(
    "[Admin Legal Document Management] Edit Legal Article Failure",
    props<{ error: string }>()
);

// Sửa item clause
export const editLegalClause = createAction(
    "[Admin Legal Document Management] Edit Legal Clause",
    props<{ payload: EditLegalClauseRequest }>()
);

export const editLegalClauseSuccess = createAction(
    "[Admin Legal Document Management] Edit Legal Clause Success",
    props<{ response: ApiResponse<ClauseByArticleResponse> }>()
);

export const editLegalClauseFailure = createAction(
    "[Admin Legal Document Management] Edit Legal Clause Failure",
    props<{ error: string }>()
);

// Sửa item section
export const editLegalSection = createAction(
    "[Admin Legal Document Management] Edit Legal Section",
    props<{ payload: EditLegalSectionRequest }>()
);

export const editLegalSectionSuccess = createAction(
    "[Admin Legal Document Management] Edit Legal Section Success",
    props<{ response: ApiResponse<SectionByChapterResponse> }>()
);

export const editLegalSectionFailure = createAction(
    "[Admin Legal Document Management] Edit Legal Section Failure",
    props<{ error: string }>()
);

// Sửa item chapter
export const editLegalChapter = createAction(
    "[Admin Legal Document Management] Edit Legal Chapter",
    props<{ payload: EditLegalChapterRequest }>()
);

export const editLegalChapterSuccess = createAction(
    "[Admin Legal Document Management] Edit Legal Chapter Success",
    props<{ response: ApiResponse<ChapterByDocumentResponse> }>()
);

export const editLegalChapterFailure = createAction(
    "[Admin Legal Document Management] Edit Legal Chapter Failure",
    props<{ error: string }>()
);

// Sửa list clause by article
export const editListClauseByArticle = createAction(
    "[Admin Legal Document Management] Edit List Clause By Article",
    props<{ payload: EditListClauseByArticleRequest }>()
);

export const editListClauseByArticleSuccess = createAction(
    "[Admin Legal Document Management] Edit List Clause By Article Success",
    props<{ response: ApiResponse<any> }>()
);

export const editListClauseByArticleFailure = createAction(
    "[Admin Legal Document Management] Edit List Clause By Article Failure",
    props<{ error: string }>()
);

// Sửa list article by section, chapter, document
export const editListArticleBySection = createAction(
    "[Admin Legal Document Management] Edit List Article By Section",
    props<{ payload: EditListArticleBySectionRequest }>()
);

export const editListArticleBySectionSuccess = createAction(
    "[Admin Legal Document Management] Edit List Article By Section Success",
    props<{ response: ApiResponse<any> }>()
);

export const editListArticleBySectionFailure = createAction(
    "[Admin Legal Document Management] Edit List Article By Section Failure",
    props<{ error: string }>()
);

// Sửa list article by chapter
export const editListArticleByChapter = createAction(
    "[Admin Legal Document Management] Edit List Article By Chapter",
    props<{ payload: EditListArticleByChapterRequest }>()
);

export const editListArticleByChapterSuccess = createAction(
    "[Admin Legal Document Management] Edit List Article By Chapter Success",
    props<{ response: ApiResponse<any> }>()
);

export const editListArticleByChapterFailure = createAction(
    "[Admin Legal Document Management] Edit List Article By Chapter Failure",
    props<{ error: string }>()
);

// Sửa list article by document
export const editListArticleByDocument = createAction(
    "[Admin Legal Document Management] Edit List Article By Document",
    props<{ payload: EditListArticleByDocumentRequest }>()
);

export const editListArticleByDocumentSuccess = createAction(
    "[Admin Legal Document Management] Edit List Article By Document Success",
    props<{ response: ApiResponse<any> }>()
);

export const editListArticleByDocumentFailure = createAction(
    "[Admin Legal Document Management] Edit List Article By Document Failure",
    props<{ error: string }>()
);

// Sửa list section by chapter
export const editListSectionByChapter = createAction(
    "[Admin Legal Document Management] Edit List Section By Chapter",
    props<{ payload: EditListSectionByChapterRequest }>()
);

export const editListSectionByChapterSuccess = createAction(
    "[Admin Legal Document Management] Edit List Section By Chapter Success",
    props<{ response: ApiResponse<any> }>()
);

export const editListSectionByChapterFailure = createAction(
    "[Admin Legal Document Management] Edit List Section By Chapter Failure",
    props<{ error: string }>()
);

// Sửa list chapter by document
export const editListChapterByDocument = createAction(
    "[Admin Legal Document Management] Edit List Chapter By Document",
    props<{ payload: EditListChapterByDocumentRequest }>()
);

export const editListChapterByDocumentSuccess = createAction(
    "[Admin Legal Document Management] Edit List Chapter By Document Success",
    props<{ response: ApiResponse<any> }>()
);

export const editListChapterByDocumentFailure = createAction(
    "[Admin Legal Document Management] Edit List Chapter By Document Failure",
    props<{ error: string }>()
);
