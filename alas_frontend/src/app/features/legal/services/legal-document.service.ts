import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  LegalDocument,
  LegalDocumentApiResponse,
  DocumentHierarchyResponse,
  FilterLegalDocumentRequest,
} from '../../models/legal-document.model';
import { ApiResponse, Page } from '@shared/models/api-response.model';

@Injectable({
  providedIn: 'root',
})
export class LegalDocumentService {
  private apiUrl = `${environment.apiUrl}/legalDocument/status`;
  private documentHierarchyUrl = `${environment.apiUrl}/references/getAllRelationships`;
  private filterUrl = `${environment.apiUrl}/legalDocument/filter`;
  private getAllDocumentsUrl = `${environment.apiUrl}/legalDocument/all`;
  constructor(private http: HttpClient) {}

  getLegalDocumentsByStatus(
    status: string,
    page: number,
    size: number,
  ): Observable<Page<LegalDocument>> {
    return this.http
      .post<
        ApiResponse<Page<LegalDocument>>
      >(this.apiUrl, { status, page, size })
      .pipe(
        map((response) => {
          if (response.status === 'SUCCESS' && response.data) {
            return response.data;
          }
          throw new Error(
            response.message || 'Không thể tải văn bản pháp luật',
          );
        }),
      );
  }
  getLegalDocumentsByStatusWithoutPagination(
    status: string,
  ): Observable<LegalDocument[]> {
    return this.http
      .post<ApiResponse<LegalDocument[]>>(this.getAllDocumentsUrl, { status })
      .pipe(
        map((response) => {
          if (response.status === 'SUCCESS' && response.data) {
            return response.data;
          }
          throw new Error(
            response.message || 'Không thể tải văn bản pháp luật',
          );
        }),
      );
  }

  getDocumentHierarchy(
    documentId: number,
  ): Observable<DocumentHierarchyResponse> {
    return this.http
      .post<DocumentHierarchyResponse>(this.documentHierarchyUrl, {
        documentId: documentId,
      })
      .pipe(
        map((response: any) => {
          // Map parents
          const mappedParents =
            response.data?.parents?.map((parent: any) => ({
              relationshipType: parent.relationshipType,
              relatedDocument: parent.document || parent.relatedDocument, // Map từ 'document' sang 'relatedDocument'
              effectiveDate: parent.effectiveDate || null,
              note: parent.note || null,
            })) || [];

          // Map children
          const mappedChildren =
            response.data?.children?.map((child: any) => ({
              relationshipType: child.relationshipType,
              relatedDocument: child.document || child.relatedDocument, // Map từ 'document' sang 'relatedDocument'
              effectiveDate: child.effectiveDate || null,
              note: child.note || null,
            })) || [];

          // Trả về response đã map đúng cấu trúc
          return {
            status: response.status,
            message: response.message,
            data: {
              document: response.data?.document,
              parents: mappedParents,
              children: mappedChildren,
            },
          } as DocumentHierarchyResponse;
        }),
      );
  }

  filterLegalDocument(
    payload: FilterLegalDocumentRequest,
  ): Observable<ApiResponse<Page<LegalDocument>>> {
    return this.http.post<ApiResponse<Page<LegalDocument>>>(
      this.filterUrl,
      payload,
    );
  }
}
