export interface ClauseInfo {
  id: number;
  clauseNumber: string;
  content: string;
  effectiveFrom: string;
  effectiveTo: string | null;
}

export interface ArticleInfo {
  id: number;
  articleNumber: number;
  title: string;
  content: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  clauses: ClauseInfo[];
}

export interface SectionInfo {
  id: number;
  sectionNumber: number;
  title: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  articles: ArticleInfo[];
}

export interface ChapterInfo {
  id: number;
  chapterNumber: number;
  title: string;
  summary: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  sections: SectionInfo[];
}

export interface DocumentInfo {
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
  chapters: ChapterInfo[];
}

export interface LawDetailApiResponse {
  status: string;
  message: string;
  data: DocumentInfo;
}