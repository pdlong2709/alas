import { HttpClient, HttpHeaders } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "@env/environment";
import { ApiResponse, Page } from "@shared/models/api-response.model";
import { CreateDocumentRequest, DocumentInfo, EditLegalArticleRequest, EditLegalChapterRequest, EditLegalClauseRequest, EditLegalDocumentRequest, EditLegalSectionRequest, EditListArticleByChapterRequest, EditListArticleByDocumentRequest, EditListArticleBySectionRequest, EditListChapterByDocumentRequest, EditListClauseByArticleRequest, EditListSectionByChapterRequest, LegalDocument, LegalDocumentRequest, OcrParseJobCreatedResponse, OcrParseJobStatusResponse, statisticDocumentRequest, StatisticDocumentResponse, ValidDocumentRequest } from "@features/models/legal-document.model";
import { Observable } from "rxjs";
import { ArticleBySectionResponse, ChapterByDocumentResponse, ClauseByArticleResponse, LegalDocumentResponse, SectionByChapterResponse } from "@features/models/legal-reference.model";

@Injectable({
    providedIn: 'root'
})
export class LegalDocumentManagementService {
    private http = inject(HttpClient);
    private readonly API_URL = `${environment.apiUrl}/admin`;
    private readonly API_URL_EDIT = `${environment.apiUrl}`;
    private readonly SKIP_LOADING_OPTIONS = {
        headers: new HttpHeaders({ 'X-Skip-Loading': 'true' })
    };
    // (payload: LegalDocumentRequest): Observable<ApiResponse<LegalDocument[]>> {
    //     return this.http.get<ApiResponse<LegalDocument[]>>(`${this.API_URL}/legal-documents`, { params: payload });
    // }

    statisticDocument(payload: statisticDocumentRequest): Observable<ApiResponse<StatisticDocumentResponse>> {
        return this.http.post<ApiResponse<StatisticDocumentResponse>>(`${this.API_URL}/legalDocuments/statisticDocument`, payload);
    }

    findAllLegalDocument(payload: LegalDocumentRequest): Observable<ApiResponse<Page<LegalDocument[]>>> {
        return this.http.post<ApiResponse<Page<LegalDocument[]>>>(`${this.API_URL}/legalDocuments/all`, payload);
    }

    findAllValidLegalDocument(payload: LegalDocumentRequest): Observable<ApiResponse<Page<LegalDocument[]>>> {
        return this.http.post<ApiResponse<Page<LegalDocument[]>>>(`${this.API_URL}/legalDocuments/allValidDocuments`, payload);
    }

    validDocument(payload: ValidDocumentRequest): Observable<ApiResponse<null>> {
        return this.http.post<ApiResponse<null>>(`${this.API_URL}/legalDocuments/validDocument`, payload);
    }

    // parse document to tree
    parseDocumentToTree(documentFile: File): Observable<ApiResponse<DocumentInfo>> {
        const formData = new FormData();
        formData.append(
            'file',
            documentFile
        )

        return this.http.post<ApiResponse<DocumentInfo>>(`${this.API_URL}/legalDocuments/parse-tree`, formData);
    }

    parseDocumentToTreeAsync(documentFile: File): Observable<ApiResponse<OcrParseJobCreatedResponse>> {
        const formData = new FormData();
        formData.append(
            'file',
            documentFile
        )
        return this.http.post<ApiResponse<OcrParseJobCreatedResponse>>(`${this.API_URL}/legalDocuments/parse-tree/async`, formData);
    }

    getAsyncParseJobStatus(jobId: number): Observable<ApiResponse<OcrParseJobStatusResponse>> {
        return this.http.get<ApiResponse<OcrParseJobStatusResponse>>(
            `${this.API_URL}/legalDocuments/parse-tree/jobs/${jobId}`,
            this.SKIP_LOADING_OPTIONS
        );
    }

    getAsyncParseJobResult(jobId: number): Observable<ApiResponse<DocumentInfo>> {
        return this.http.get<ApiResponse<DocumentInfo>>(
            `${this.API_URL}/legalDocuments/parse-tree/jobs/${jobId}/result`,
            this.SKIP_LOADING_OPTIONS
        );
    }

    cancelAsyncParseJob(jobId: number): Observable<ApiResponse<null>> {
        return this.http.post<ApiResponse<null>>(
            `${this.API_URL}/legalDocuments/parse-tree/jobs/${jobId}/cancel`,
            null,
            this.SKIP_LOADING_OPTIONS
        );
    }

    createDocument(payload: CreateDocumentRequest): Observable<ApiResponse<DocumentInfo>> {
        return this.http.post<ApiResponse<DocumentInfo>>(`${this.API_URL}/legalDocuments/createDocument`, payload);
    }

    //Edit item
    editLegalDocument(payload: EditLegalDocumentRequest): Observable<ApiResponse<LegalDocumentResponse>> {
        return this.http.post<ApiResponse<LegalDocumentResponse>>(`${this.API_URL}/legalDocuments/edit`, payload);
    }

    editLegalArticle(payload: EditLegalArticleRequest): Observable<ApiResponse<ArticleBySectionResponse>> {
        return this.http.post<ApiResponse<ArticleBySectionResponse>>(`${this.API_URL_EDIT}/legalArticles/edit`, payload);
    }

    editLegalClause(payload: EditLegalClauseRequest): Observable<ApiResponse<ClauseByArticleResponse>> {
        return this.http.post<ApiResponse<ClauseByArticleResponse>>(`${this.API_URL_EDIT}/legalClauses/edit`, payload);
    }

    editLegalSection(payload: EditLegalSectionRequest): Observable<ApiResponse<SectionByChapterResponse>> {
        return this.http.post<ApiResponse<SectionByChapterResponse>>(`${this.API_URL_EDIT}/legalSections/edit`, payload);
    }

    editLegalChapter(payload: EditLegalChapterRequest): Observable<ApiResponse<ChapterByDocumentResponse>> {
        return this.http.post<ApiResponse<ChapterByDocumentResponse>>(`${this.API_URL_EDIT}/legalChapters/edit`, payload);
    }

    //Edit list clauses by article
    editListClauseByArticle(payload: EditListClauseByArticleRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL_EDIT}/legalArticles/editListClause`, payload);
    }

    //Edit list articles by section, chapter, document
    editListArticleBySection(payload: EditListArticleBySectionRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL_EDIT}/legalArticles/editListBySection`, payload);
    }

    editListArticleByChapter(payload: EditListArticleByChapterRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL_EDIT}/legalArticles/editListByChapter`, payload);
    }

    editListArticleByDocument(payload: EditListArticleByDocumentRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL_EDIT}/legalArticles/editListByDocument`, payload);
    }

    // Edit list sections by chapter
    editListSectionByChapter(payload: EditListSectionByChapterRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL_EDIT}/legalSections/editListByChapter`, payload);
    }

    // Edit list chapter by document
    editListChapterByDocument(payload: EditListChapterByDocumentRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.API_URL_EDIT}/legalChapters/editListChapter`, payload);
    }
}
