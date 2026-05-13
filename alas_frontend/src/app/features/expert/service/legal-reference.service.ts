import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "@env/environment";
import { ArticleBySectionResponse, ChapterByDocumentResponse, ClauseByArticleResponse, LegalArticleByDocumentRequest, LegalArticleBySectionRequest, LegalChapterByDocumentRequest, LegalClauseByArticleRequest, LegalDocumentByStatusRequest, LegalDocumentNoPageRequest, LegalDocumentResponse, LegalSectionByChapterRequest, SectionByChapterResponse } from "@features/models/legal-reference.model";
import { ApiResponse } from "@features/models/legal-scenario-guest.model";
import { Observable } from "rxjs";

@Injectable({
    providedIn: "root"
})
export class LegalReferenceService {
    private http = inject(HttpClient);
    private readonly API_URL = `${environment.apiUrl}`;

    findAllLegalDocumentByStatus(payload: LegalDocumentNoPageRequest): Observable<ApiResponse<LegalDocumentResponse[]>> {
        return this.http.post<ApiResponse<LegalDocumentResponse[]>>(`${environment.apiUrl}/legalDocument/all`, payload);
    }

    getAllChaptersByDocument(payload: LegalChapterByDocumentRequest): Observable<ApiResponse<ChapterByDocumentResponse[]>> {
        return this.http.post<ApiResponse<ChapterByDocumentResponse[]>>(`${environment.apiUrl}/legalChapters/getAllChaptersByDocument`, payload);
    }
    getAllSectionsByChapter(payload: LegalSectionByChapterRequest): Observable<ApiResponse<SectionByChapterResponse[]>> {
        return this.http.post<ApiResponse<SectionByChapterResponse[]>>(`${environment.apiUrl}/legalSections/getAllSectionsByChapter`, payload);
    }
    getAllArticlesBySection(payload: LegalArticleBySectionRequest): Observable<ApiResponse<ArticleBySectionResponse[]>> {
        return this.http.post<ApiResponse<ArticleBySectionResponse[]>>(`${environment.apiUrl}/legalArticles/getAllArticlesBySection`, payload);
    }
    getAllClausesByArticle(payload: LegalClauseByArticleRequest): Observable<ApiResponse<ClauseByArticleResponse[]>> {
        return this.http.post<ApiResponse<ClauseByArticleResponse[]>>(`${environment.apiUrl}/legalClauses/getAllClausesByArticle`, payload);
    }
    getAllArticleByDocument(payload: LegalArticleByDocumentRequest): Observable<ApiResponse<ArticleBySectionResponse[]>> {
        return this.http.post<ApiResponse<ArticleBySectionResponse[]>>(`${environment.apiUrl}/legalArticles/getAllArticlesByDocument`, payload);
    }
}