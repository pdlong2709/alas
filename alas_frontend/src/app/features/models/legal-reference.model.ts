import { ScenarioReferenceType } from "@shared/enums/legal-scenario.enum";

// =========== response backend model ===========

export interface ScenarioReferenceResponse {
    type: ScenarioReferenceType;
    scenarioId: number;
    documentId?: number;
    chapterId?: number;
    sectionId?: number;
    articleId?: number;
    clauseId?: number;
    displayText: string;
}
export interface LegalDocumentResponse {
    id: number;
    documentCode: string;
    documentType: string;
    title: string;
    issuingBody: string;
    issueDate: string;
    effectiveDate: string;
    expireDate: string;
    gazetteNumber: string;
    documentStatus: string;
    sourceUrl: string;

}

export interface ChapterByDocumentResponse {
    id: number;
    chapterNumber: number;
    title: string;
    summary: string;
    orderIndex: number;
    effectiveFrom: string;
    effectiveTo: string;
}

export interface SectionByChapterResponse {
    id: number;
    sectionNumber: number | null;
    title: string | null;
    orderIndex: number;
    effectiveFrom: string;
    effectiveTo: string;
}

export interface ArticleBySectionResponse {
    id: number;
    articleNumber: number;
    title: string;
    content: string;
    orderIndex: number;
    effectiveFrom: string;
    effectiveTo: string;
}

export interface ClauseByArticleResponse {
    id: number;
    clauseNumber: string;
    content: string;
    orderIndex: number;
    effectiveFrom: string;
    effectiveTo: string;
}
// =========== request backend model ===========

export interface ScenarioReferenceRequest {
    userId: number;
    scenarioId: number;
    referenceType: ScenarioReferenceType;
    documentId?: number;
    chapterId?: number;
    sectionId?: number;
    articleId?: number;
    clauseId?: number;
}

export interface LegalDocumentByStatusRequest {
    status: string;
    page: number;
    size: number;
}

export interface LegalDocumentNoPageRequest {
    status: string;
}

export interface LegalChapterByDocumentRequest {
    documentTitle: string;
}

export interface LegalSectionByChapterRequest {
    documentTitle: string;
    chapterNumber: number;
}

export interface LegalArticleBySectionRequest {
    documentTitle: string;
    chapterNumber: number;
    sectionNumber: number | null;
}

export interface LegalClauseByArticleRequest {
    documentTitle: string;
    chapterNumber: number;
    sectionNumber: number | null;
    articleNumber: number;
}

export interface LegalArticleByDocumentRequest {
    documentTitle: string;
}

export interface EditListReferenceScenarioRequest {
    userId: number;
    scenarioId: number;
    references: ScenarioReferenceRequest[];
}

export interface EditItemReferenceScenarioRequest {
    referenceId: number;
    documentId?: number;
    chapterId?: number;
    sectionId?: number;
    articleId?: number;
    clauseId?: number;
    referenceType: ScenarioReferenceType;
}