import { DocumentStatus, DocumentType } from "@shared/enums/document.enum";
import { OcrJobStatus } from "@shared/enums/orc-job-status.enum";

export interface LegalDocument {
  id: number;
  documentCode: string;
  documentType: string;
  title: string;
  issuingBody: string;
  issueDate: string;
  effectiveDate: string;
  expireDate: string | null;
  gazetteNumber: string | null;
  documentStatus: string;
  sourceUrl: string;
}

export interface LegalDocumentApiResponse {
  status: string;
  message: string;
  data: LegalDocument[];
}

export interface DocumentRelationship {
  relationshipType: string;
  relatedDocument: LegalDocument;
  effectiveDate: string | null;
  note: string | null;
}

export interface DocumentHierarchyResponse {
  status: string;
  message: string;
  data: {
    document: LegalDocument;
    parents: DocumentRelationship[];
    children: DocumentRelationship[];
  };
}

export interface statisticDocumentRequest {
  userId: number;
}

export interface FilterLegalDocumentRequest {
  documentCode: string | null;
  documentType: string | null;    // phải có giá trị hoặc null
  effectiveDate: string | null;
  expiredDate: string | null;
  issueDate: string | null;
  issuingBody: string | null;           // phải có giá trị hoặc null
  documentStatus: DocumentStatus | null;   // phải có giá trị hoặc null
  title: string | null;
  page: number;
  size: number;
}

export interface LegalDocumentRequest {
  page: number;
  size: number;
}

export interface ValidDocumentRequest {
  documentId: number;
  userId: number;
}

// document tree
export interface DocumentInfo {
  id: number;
  documentCode: string;
  documentType: DocumentType;
  title: string;
  issuingBody: string;
  issueDate: string;
  effectiveDate: string;
  expireDate: string;
  gazetteNumber: string;
  documentStatus: DocumentStatus;
  sourceUrl: string;
  chapters: ChapterInfo[];
}

export interface ChapterInfo {
  id: number;
  chapterNumber: number;
  title: string;
  summary: string;
  effectiveFrom: string;
  effectiveTo: string;
  orderIndex: number;
  sections: SectionInfo[];
}

export interface SectionInfo {
  id: number;
  sectionNumber: number;
  title: string;
  effectiveFrom: string;
  effectiveTo: string;
  orderIndex: number;
  articles: ArticleInfo[];
}

export interface ArticleInfo {
  id: number;
  articleNumber: number;
  title: string;
  content: string;
  effectiveFrom: string;
  effectiveTo: string;
  orderIndex: number;
  clauses: ClauseInfo[];
}

export interface ClauseInfo {
  id: number;
  clauseNumber: string;
  content: string;
  effectiveFrom: string;
  effectiveTo: string;
  orderIndex: number;
}

export interface OcrParseJobCreatedResponse {
  id: number;
  status: OcrJobStatus;
}

export interface OcrParseJobStatusResponse {
  id: number;
  status: OcrJobStatus;
  progress: number;
  totalPages: number;
  processedPages: number;
  errorMessage: string;
  startedAt: string;
  finishedAt: string;
  updatedAt: string;
}


// request

export interface CreateDocumentRequest {
  documentCode: string;
  documentType: DocumentType;
  title: string;
  issuingBody: string;
  issueDate: string;
  effectiveDate: string;
  expireDate: string;
  gazetteNumber: string;
  sourceUrl: string;
  chapters: ChapterRequest[] | null;
  articles: ArticleRequest[] | null;
}

export interface ChapterRequest {
  chapterNumber: number;
  title: string;
  summary: string;
  effectiveFrom: string;
  effectiveTo: string;
  orderIndex: number;
  sections: SectionRequest[];
}

export interface SectionRequest {
  sectionNumber: number;
  title: string;
  effectiveFrom: string;
  effectiveTo: string;
  orderIndex: number;
  articles: ArticleRequest[];
}

export interface ArticleRequest {
  articleNumber: number;
  title: string;
  content: string;
  orderIndex: number;
  effectiveFrom: string;
  effectiveTo: string;
  clauses: ClauseRequest[];
}

export interface ClauseRequest {
  clauseNumber: string;
  content: string;
  orderIndex: number;
  effectiveFrom: string;
  effectiveTo: string;
}

export interface EditLegalDocumentRequest {
  id: number;
  documentCode: string;
  documentType: DocumentType;
  title: string;
  issuingBody: string;
  issueDate: string;
  effectiveDate: string;
  expireDate: string;
  gazetteNumber: string;
  documentStatus: DocumentStatus;
  sourceUrl: string;
}

export interface EditLegalChapterRequest {
  id?: number;
  chapterNumber: number;
  title: string;
  summary: string;
  orderIndex: number;
  effectiveFrom: string;
  effectiveTo: string;
}

export interface EditLegalSectionRequest {
  id?: number;
  sectionNumber: number;
  title: string;
  orderIndex: number;
  effectiveFrom: string;
  effectiveTo: string;
}

export interface EditLegalArticleRequest {
  id?: number;
  articleNumber: number;
  title: string;
  content: string;
  effectiveFrom: string;
  effectiveTo: string;
  orderIndex: number;
}

export interface EditLegalClauseRequest {
  id?: number;
  clauseNumber: string;
  content: string;
  effectiveFrom: string;
  effectiveTo: string;
  orderIndex: number;
}
export interface EditListClauseByArticleRequest {
  articleId: number;
  editClauseByArticleRequestList: EditLegalClauseRequest[];
}

export interface EditListArticleBySectionRequest {
  sectionId: number;
  editArticleBySectionRequestList: EditLegalArticleRequest[];
}

export interface EditListArticleByChapterRequest {
  chapterId: number;
  editArticleByChapterRequestList: EditLegalArticleRequest[];
}

export interface EditListArticleByDocumentRequest {
  documentId: number;
  editArticleByDocumentRequestList: EditLegalArticleRequest[];
}

export interface EditListSectionByChapterRequest {
  chapterId: number;
  editSectionByChapterRequestList: EditLegalSectionRequest[];
}

export interface EditListChapterByDocumentRequest {
  documentId: number;
  editChapterByDocumentRequestList: EditLegalChapterRequest[];
}

export interface StatisticDocumentResponse {
  total: number;
  draftDocument: number;
  validDocument: number;
  inValidDocument: number;
}